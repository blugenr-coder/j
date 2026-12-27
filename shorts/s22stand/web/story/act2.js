// s22 "We Sleep Standing Up" - ACT 2 (lines 12-24 = docs/shotlist.md S24-S51): the tap + the sunrise, the wrong theory, Wednesday's
// friend's dad (CLEAR YOUR DESK), the smash + the buckled straps, the Mayor's shout + the seven windows, Thursday night on the floor,
// the eyeless head in the glass, "Yep.", CRASH + the grab, the ankle + the yank over the rooftops, the town watching from its
// boards, "I'm... fine.", the squeeze + the slipping hands.
// Contract (docs/ENGINE_R8.md): export default (E) => ({ lines: [12, 24], shots: { i: fn }, sub: { i: [sub-shots] } }).
// Ported from web/test/sl22.js (the runnable shot list), self-contained (docs/ACT_NOTES.md): world22 + the Long Man rig are built
// idempotently (guards on SET.T22.rooms / T22.LM, as sl22.js), nothing else is created at build.
// EVERY time is a word time W(line, 'word', n) (n = 0-based occurrence) or a line start / end from build/timing.json (the PIPER
// PLACEHOLDER now, the user's recording later), never seconds. Lenses are re-solved every frame and written into the sub-shot's
// P / L before cam(), so the engine's beats (crash-ins) and drift ride on top.
import { world22 } from './m22/world22.js';
import { longMan22GLB } from './m22/longman22.js';
function build(E) {
  const { THREE, v3, PI, look, cam, SET, CH, B, world } = E;
  const clamp = E.clamp || ((x, a = 0, b = 1) => Math.min(b, Math.max(a, x)));
  E.CAM.cutOffset = 0.03;
  // ------------------------------------------------------------------------------------------------ the #22 world (if no other part built it)
  if (!(SET.T22 && SET.T22.rooms)) { world.traverse(n => { if (/^stub_/.test(n.name)) n.visible = false; });
    for (const c of [...world.children]) { if (c.isGroup || c.type === 'Object3D') { const p = c.position; if (Math.abs(p.x) < 95 && Math.abs(p.z) < 95 && Math.abs(p.y) < 2 && !c.userData.isChar) { if (!Object.values(CH).some(ch => ch.g === c)) c.visible = false; } } }
    world22(E); }
  const T22 = SET.T22;
  const LM = T22.LM && T22.LM.tapArm ? T22.LM : longMan22GLB(E); T22.LM = LM;
  const tn = SET.tn, bd = SET.bd, BO = T22.boards, RMF = T22.rooms.fam;
  // ------------------------------------------------------------------------------------------------ helpers
  const TM = E.TIMING.timing, norm = w => w.toLowerCase().replace(/[^a-z0-9']/g, '');
  const W = (i, w, n = 0) => { for (const x of TM[i].words) if (norm(x.w) === w && n-- === 0) return x.s; throw new Error(`act2: no word ${w} in line ${i}`); };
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
  const D0 = { v: 0.25, yaw: 0.4, pitch: 0.15, push: 0.25, mode: 'wander' }, DF = { v: 0.12, yaw: 0.3, pitch: 0.06, push: 0.15, mode: 'wander' },
    DS = { v: 0.14, yaw: 0.45, pitch: 0.03, push: 0.18, mode: 'wander' }, DD = { v: 0.07, yaw: 0.5, pitch: 0.2, push: 0.3, mode: 'wander' },
    DT = { v: 0.03, yaw: 0.25, pitch: 0.08, push: 0.15, mode: 'wander' };
  const LN = {}, LOG = {};
  const sp = (tag, at, lens, o = {}) => ({ tag, at, lens, drift: D0, ease: 'out', ...o });
  const chk = (k, ...a) => { if (LOG[k]) return; LOG[k] = 1; console.warn('ACT2', k, ...a.map(x => typeof x === 'string' ? x : JSON.stringify(x))); };
  const crash = (at, k = 0.62, o = {}) => B.crashIn(at, k, { lead: -0.02, dur: 0.2, ...o });
  const f3 = p => p.toArray().map(x => +x.toFixed(2));
  const shadowWide = r => { const c = E.sun.shadow.camera; Object.assign(c, { left: -r, right: r, top: r, bottom: -r, near: 1, far: Math.max(170, 4 * r) }); c.updateProjectionMatrix(); E.sun.shadow.needsUpdate = true; };
  const away = id => { if (CH[id]) E.S(id, v3(0, -200, 0), 0, { t: 0 }); };
  const hideCast = (keep = []) => Object.keys(CH).forEach(id => { if (!keep.includes(id)) away(id); });
  const st = (id, p, ry, t, face = 'normal', pose = {}) => { if (!CH[id]) return null; const q = p.clone(); q.y = SET.gy(q.x, q.z); E.S(id, q, ry, { t, face, calm: true, ...pose }); CH[id].setFace(face); SET.groundFeet(id); SET.qaState22(id, 'feet'); return CH[id]; };
  const VX = Array.from({ length: 36 }, (_, k) => 'v' + k).filter(i => CH[i]);
  const NIGHT = { look: 'fnight' }, DAY = { look: 'fday' }, BED = { look: 'fbed', room: 'fam' }, FLY = { look: 'fflight' };
  const PB = T22.MAT.pillowB, PY = T22.MAT.pillowY;
  // ---- the bedroom (room-local SET.bd): the boards, the floor spots under the sill (STAGING 1c), the window
  const floorM = RMF.room.getObjectByName('room22_floor_fam');
  const FWIN = RMF.win;                                                    // { c (glass centre), right, up, out (-z), w, h }
  const strapParents = t => { SET.sleepOn22('mom', BO.mom, t + 0.3, { face: 'closed' }); SET.sleepOn22('dad', BO.dad, t + 1.1, { face: 'closed' }); };
  const straps = (k, on) => { const b = BO[k]; if (b && b.userData.straps) b.userData.straps.forEach(s => s.visible = on); };
  // THE FLOOR (L17-L20, act2 restage): both kids flat on their backs UNDER THE WINDOW, PERPENDICULAR to the window wall, heads toward
  // it (just in front of the two boards' footrests, z -1.99 / -2.26), side by side between the boards: from the feet end (the room)
  // a high lens reads both faces upright with the window above them. Mia on the right (+x, her board's side), Daniel on the left.
  const MIA_P = bd(0.85, 0, -1.15), DAN_P = bd(-0.68, 0, -0.85), HEADDIR = v3(0, 0, -1);
  const lieKids = (t, o = {}) => { straps('dan', false); straps('mia', false);
    SET.floorLie22('mia', MIA_P, HEADDIR, t, { face: o.mia || 'scared', surf: floorM, lookAt: o.miaAt, turn: o.miaTurn ?? 0 });
    if (o.dan !== false) SET.floorLie22('dan', DAN_P, HEADDIR, t + 0.5, { face: o.dan || 'scared', surf: floorM, lookAt: o.danAt, turn: o.danTurn ?? 0 }); };
  // ---- the Long Man: the head at the bedroom glass, walking past, the flight hold
  const GYB = -4.58;   // the street level outside the bedroom (room-local), review22_0
  const headAt = (t, target, lk) => { const hands = { L: { at: bd(5.0, GYB + 0.35, -7.9), pole: v3(1, 1, 0), hand: { f: v3(0.83, 0, 0.55).normalize(), n: v3(0, -1, 0) }, fingers: [[0.04, 0.02, 0.02], [0.04, 0.02, 0.02], [0.04, 0.02, 0.02], [0.04, 0.02, 0.02]], spread: 0.5, thumb: -0.25 },
      R: { at: bd(-5.0, GYB + 0.35, -7.9), pole: v3(-1, 1, 0), hand: { f: v3(-0.83, 0, 0.55).normalize(), n: v3(0, -1, 0) }, fingers: [[0.04, 0.02, 0.02], [0.04, 0.02, 0.02], [0.04, 0.02, 0.02], [0.04, 0.02, 0.02]], spread: 0.5, thumb: -0.25 } };
    LM.root.visible = true; return LM.poseHeadAt({ p: bd(target.x - bd(0, 0, 0).x, GYB, -13.8), ry: PI, hip: 1.25, spine: 0.6, neck: 0.3, kneeOut: 0.85, head: [0.15 + lk[0], lk[1]], arms: hands }, target, { L: v3(3.4, 0, -1.6), R: v3(-3.4, 0, -1.6) }); };
  const walkPast = (t, t0, o = {}) => { LM.root.visible = true; LM.pose(LM.walkPose(t, { from: o.from || bd(-9, GYB, -12), ry: o.ry ?? -PI / 2, t0, steps: o.steps ?? 6, T: 1.6, L: 4.5 })); };
  const HIGH = { p: tn(-11, 0.02, 16), ry: -0.86 };
  const HOLD = { ringY: 0.2, gap: 0.0, thumbDir: 'down' };
  const highHold = (t, o = {}) => { const base = { p: HIGH.p, ry: HIGH.ry, hip: 0.1, spine: 0.08, head: [0.35, 0.2], legs: { L: tn(-12.4, 0.02, 13.4), R: tn(-9.6, 0.02, 18.6) } };
    LM.root.visible = true; LM.pose(base); const sh = LM.N.ShoulderR.getWorldPosition(v3()); const fw = v3(-Math.sin(HIGH.ry), 0, -Math.cos(HIGH.ry));
    const C = sh.clone().addScaledVector(fw, 8.5).add(v3(0, 8.0 - (o.lower ?? 0), 0)).add(v3(0.25 * Math.sin(t * 1.1), 0.18 * Math.sin(t * 1.7), 0));
    const H = LM.holdArm('R', C, fw, { close: o.close ?? 1, squeeze: o.squeeze ?? 0, ...HOLD });
    LM.pose({ ...base, arms: { R: H, L: { atRel: v3(-2.2, -15.6, 1.2), curl: 0.55 } } }); return { C, n: fw, ry: LM.bodyRy(fw) }; };
  const people = (Hd, t, o = {}) => { SET.grabbed22('mia', Hd.C, Hd.ry, t, { anchor: 'torso', arms: o.arms ?? 'up', heldLeg: o.dan === false ? null : 'L', kick: o.dan === false ? (o.kick ?? 0.15) : 0, face: o.miaFace ?? 'fright' });
    if (o.sob) SET.sobArms22('mia', t, {});
    let r = null; if (o.dan !== false) { r = danHang(t + 0.4, { slide: o.slide ?? 0, face: o.danFace ?? 'fright', yaw: o.danYaw ?? 0, look: o.danLook ?? 0, relL: o.relL ?? 0 }); if (!LOG['hang' + Math.round(t)]) chk('hang' + Math.round(t), 'gapR', r.gapR, 'gapL', r.gapL, 'clash', r.clash, 'headLeg', r.headLeg); }
    SET.qaState22('mia', 'air'); if (o.dan !== false) SET.qaState22('dan', 'air'); LM.root.userData.qaHeldBy = 'mia'; if (r) Hd.G = r.G; return r; };
  // DANIEL ON MIA'S ANKLE, FACE FREE (act2; replaces cast22 ankleHang22 for the air beats, docs/shotlist.md OPEN 1): ankleHang22 hangs
  // him FACING her leg with the leg between his raised arms, so her shoe always sits in front of his face. Here he hangs BESIDE the
  // leg, facing the same way as Mia: his right arm straight up, its side face ON the leg's outer face; his left arm raised across
  // BEHIND his head (clash-free aim, SET.armTo22), its end ON the leg's back face. The leg is above his right shoulder, his head
  // beside it: one lens can hold both faces. o.slide 0..1 = the grip slips down onto the shoe (24). Measured each frame: the two
  // hand gaps (returned), the head / torso vs both of her legs (SAT 0 required: the body is walked out along -R until clear).
  const pb = (id, k) => SET.partBox(id, k);
  const ext = (Bx, d) => Bx.ax.reduce((m, a, i) => m + Math.abs(a.dot(d)) * Bx.h[i], 0);
  const danHang = (t, o = {}) => { const id = 'dan', face = o.face ?? 'fright';
    // both her ankles together (she holds her legs still while he hangs: grabbed22 kick 0): the grip G between them
    const grip = k => { const Lg = pb('mia', k); let ia = 0; for (let i = 1; i < 3; i++) if (Lg.h[i] > Lg.h[ia]) ia = i;
      const ax = Lg.ax[ia].clone(); if (ax.y > 0) ax.negate(); const len = 2 * Lg.h[ia]; return { Lg, ax, p: Lg.c.clone().addScaledVector(ax, Lg.h[ia] - lerp(0.2, 0.06, clamp(o.slide ?? 0)) * len) }; };
    const gl = grip('LegL'), gr = grip('LegR'), G = gl.p.clone().lerp(gr.p, 0.5), Lg = gl.Lg;
    const tq = CH.mia.P.Torso.getWorldQuaternion(new THREE.Quaternion()); const Fm = v3(0, 0, -1).applyQuaternion(tq).setY(0).normalize();
    // he faces Mia's way (o.yaw turns him), his BACK to her leg: both arms raised and swung back over his head, the arm ends clamping
    // the leg from his left + right
    const Fd = Fm.clone().applyAxisAngle(v3(0, 1, 0), o.yaw ?? 0), Rd = v3().crossVectors(Fd, v3(0, 1, 0)).normalize(), ry = Math.atan2(-Fd.x, -Fd.z);
    const ch = E.S(id, v3(0, 0, 0), ry, { t, face, calm: true }); ch.setFace(face);
    const ph = 1.7, kick = o.kick ?? 0.3, f = t * 2 * PI * 1.5 + ph;
    SET.aim(id, 'LegL', 0.1 + kick * 0.22 * Math.sin(f), 0, -0.04); SET.aim(id, 'LegR', 0.05 + kick * 0.22 * Math.sin(f + PI), 0, 0.05);
    SET.aim(id, 'ArmL', PI + 0.4, 0, 0.1); SET.aim(id, 'ArmR', PI + 0.4, 0, -0.1); ch.g.updateMatrixWorld(true);
    const A0 = pb(id, 'ArmL'), Hd = pb(id, 'Head'), gap = 0.005;
    const off = Math.max(...[gl, gr].map(g => Math.abs(g.Lg.c.clone().sub(G).dot(Rd)) + ext(g.Lg, Rd))) + ext(A0, Rd) + gap + (o.spread ?? 0), tR = G.clone().addScaledVector(Rd, off), tL = G.clone().addScaledVector(Rd, -off);
    const back = Math.max(ext(gl.Lg, Fd), ext(gr.Lg, Fd)) + ext(Hd, Fd) + 0.03 + (o.back ?? 0);       // his head in front of her leg, 3 cm clear
    const sh = () => ch.P.ArmL.getWorldPosition(v3()).add(ch.P.ArmR.getWorldPosition(v3())).multiplyScalar(0.5);
    { const L1 = SET.hand(id, 'ArmL').distanceTo(ch.P.ArmL.getWorldPosition(v3())), drop = Math.sqrt(Math.max(0.01, L1 * L1 - back * back));
      ch.g.position.add(G.clone().addScaledVector(Fd, back).add(v3(0, -drop, 0)).sub(sh())); ch.g.updateMatrixWorld(true); }
    for (let it = 0; it < 6; it++) { SET.reach2_0(id, 'ArmL', tL); SET.reach2_0(id, 'ArmR', tR); ch.g.updateMatrixWorld(true);
      const hm = SET.hand(id, 'ArmL').add(SET.hand(id, 'ArmR')).multiplyScalar(0.5); const dl = G.clone().sub(hm); dl.addScaledVector(Fd, -dl.dot(Fd));
      ch.g.position.add(dl); const fz = sh().sub(G).dot(Fd); ch.g.position.addScaledVector(Fd, back - fz); ch.g.updateMatrixWorld(true); }
    SET.reach2_0(id, 'ArmL', tL); SET.reach2_0(id, 'ArmR', tR); ch.g.updateMatrixWorld(true);
    // hunt: o.relL 0..1 = his LEFT hand lets go of her left ankle (L24 "My hands were slipping"; L21 runs it backwards: the right hand
    // grabs first, the left joins): its target peels OUT to his left, then down to his side (an arc in his side plane, clear of her legs
    // and his head), a small flail once free. The right hand keeps its grip (act3 picks up with the right arm up, the left flailing).
    if ((o.relL ?? 0) > 0) { const k = clamp(o.relL), out = sm(0, 0.55, k), dn = sm(0.3, 1, k), sh0 = ch.P.ArmL.getWorldPosition(v3()), fl = Math.sin(t * 2 * PI * 1.5);
      const tgt = tL.clone().addScaledVector(Rd, -0.75 * out).add(v3(0, -1.0 * dn, 0)).addScaledVector(Fd, 0.12 * dn * (1 + 0.3 * fl * dn));
      const L1 = SET.hand(id, 'ArmL').distanceTo(sh0), dir = tgt.clone().sub(sh0); if (dir.length() > 0.01) tgt.copy(sh0).addScaledVector(dir.normalize(), L1);
      SET.reach2_0(id, 'ArmL', tgt); ch.g.updateMatrixWorld(true); }
    rotJ(id, 'Head', o.headUp ?? 0.15, clamp(o.look ?? 0, -0.5, 0.5));
    // a small pendulum about the grip (pure in t)
    { const sw = (o.swing ?? 1) * 0.04 * Math.sin(t * 2 * PI * 0.55 + ph), q = new THREE.Quaternion().setFromAxisAngle(Rd, sw), g = ch.g; g.position.sub(G).applyQuaternion(q).add(G); g.quaternion.premultiply(q); g.updateMatrixWorld(true); }
    SET.qaAllow22(id, 'mia', { parts: ['ArmL', 'ArmR'], tol: 0.03 }); SET.qaState22(id, 'air');
    const clash = SET.armClash22(id, 'ArmL').concat(SET.armClash22(id, 'ArmR')).reduce((m, c) => Math.max(m, c.d), 0);
    const headLeg = Math.max(...['LegL', 'LegR'].map(q => SET.sat22(pb(id, 'Head'), pb('mia', q)))), armLeg = Math.max(...['ArmL', 'ArmR'].flatMap(a => ['LegL', 'LegR'].map(q => SET.sat22(pb(id, a), pb('mia', q)))));
    return { gapR: +SET.hand(id, 'ArmR').distanceTo(tR).toFixed(3), gapL: +SET.hand(id, 'ArmL').distanceTo(tL).toFixed(3), clash: +clash.toFixed(3), headLeg: +headLeg.toFixed(3), armLeg: +armLeg.toFixed(3), G }; };
  const rotJ = (id, k, x = 0, y = 0, z = 0) => { const J = CH[id].P[k]; J.quaternion.multiply(new THREE.Quaternion().setFromEuler(new THREE.Euler(x, y, z))); CH[id].g.updateMatrixWorld(true); };
  let CUR = null;
  const frame = Hd => { const F = Hd.n.clone().setY(0).normalize(), R = v3().crossVectors(F, v3(0, 1, 0)).normalize(); return { F, R }; };
  const danSide = (sg, d0, d1, ta, tb) => t => { const { F, R } = frame(CUR), Dh = head('dan'), at = d => Dh.clone().addScaledVector(R, 0.85 * d * sg).addScaledVector(F, d).add(v3(0, 0.4, 0));
    return mv(at(d0), Dh.clone().lerp(CUR.C, 0.35), at(d1), Dh.clone().lerp(CUR.C, 0.35), ta, tb)(t); };
  const atC = (f, r, u, l = [0, 0, 0]) => () => { const { F, R } = frame(CUR); return { P: CUR.C.clone().addScaledVector(F, f).addScaledVector(R, r).add(v3(0, u, 0)), L: CUR.C.clone().addScaledVector(F, l[0]).addScaledVector(R, l[1]).add(v3(0, l[2], 0)) }; };
  const atCmv = (a, b, ta, tb) => (A, t) => { const k = eio((t - ta) / Math.max(0.05, tb - ta)); const Aq = atC(...a)(), Bq = atC(...b)(); return { P: Aq.P.lerp(Bq.P, k), L: Aq.L.lerp(Bq.L, k) }; };
  const KEYS = T22.keys;
  // the kids in the hand: a lens in the hold frame (F = the way both kids face, R its right) on a point between Mia's head (k 0) and
  // Daniel's (k 1), eased from lens a to lens b: [f, r, up, k]
  const kidsAt = (f, r, u, k) => { const { F, R } = frame(CUR), M = head('mia').lerp(head('dan'), k); return { P: M.clone().addScaledVector(F, f).addScaledVector(R, r).add(v3(0, u, 0)), L: M }; };
  const kidsMv = (a, b, ta, tb) => (A, t) => { const e = eio((t - ta) / Math.max(0.05, tb - ta)), Aq = kidsAt(...a), Bq = kidsAt(...b); return { P: Aq.P.lerp(Bq.P, e), L: Aq.L.lerp(Bq.L, e) }; };

  // ================================================================================================ ACT 2 (lines 12-24)
  // L12 floor POV under the boards (Daniel's view): the Long Man's legs stride past outside the window; "tapped HER window": ONE
  // fingertip taps the glass on Mia's side (LM.tapArm: zero speed at the touch, ON 'tapped' + 0.05); "and the sun came up": the
  // orange sunrise flood ramps in through the window from 'sun' (0.6 s), the legs walk away.
  // the Long Man's cold rim (longman22 material uniform uRimK, default 0.55): raised on the night window shots so the black hand /
  // head reads against the night sky through the glass; reset every frame by the install
  const LMMAT = (() => { let m = null; LM.root.traverse(n => { if (!m && n.isMesh) m = n.material; }); return m; })();
  const rimK = k => { const sh = LMMAT && LMMAT.userData.sh; if (sh) sh.uniforms.uRimK.value = k; };
  // the tap: tip ON the glass at tT with zero speed, held there 0.3 s (time frozen at the touch: the speed is already 0), then the
  // symmetric retract
  const TAPHOLD = 0.3, tapT = (t, tT) => (t < tT ? t : t < tT + TAPHOLD ? tT : t - TAPHOLD);
  const tapGlass = (t, tT) => { const tgt = FWIN.c.clone().addScaledVector(FWIN.right, 0.22).add(v3(0, 0.12, 0))   /* hunt: x 0.5 sat behind the right curtain from the room */.addScaledVector(FWIN.out, 0.01); t = tapT(t, tT);
    const base = { p: bd(1.4, GYB, -8.6), ry: PI, drop: -2.4, hip: 0.5, spine: 0.35, head: [0.5, 0], legs: { L: bd(0.2, GYB, -7.9), R: bd(2.6, GYB, -9.7) }, arms: { L: { atRel: v3(-1.6, -14.6, 1.6), curl: 0.45 } } };
    LM.root.visible = true; LM.pose({ ...base, arms: { ...base.arms, R: LM.tapArm('R', tgt, FWIN.out.clone(), t, tT, { base }) } }); chk('tap12', 'tip-target', +LM.tips('R')[0].distanceTo(tgt).toFixed(3)); };
  // Daniel where L11 left him (act1 strapFall22: flat on his back under his board, head toward the wall), awake
  const danFloor = (t, o = {}) => SET.strapFall22('dan', BO.dan, t, W(11, 'snapped'), { floor: floorM, dur: 0.5, face1: o.face || 'huge', lookAt: o.lookAt });
  // the family house in town (its upstairs window = our bedroom): the outward normal, the street axis, the ground point under the window
  const famWin = () => { const Wn = SET.win22(KEYS.family, 'L'), out = Wn.out.clone().setY(0).normalize(), rt = Wn.right.clone().setY(0).normalize(); const g = Wn.win.clone(); g.y = SET.gy(g.x, g.z) + 0.02; return { Wn, out, rt, g }; };
  LN[12] = { lookOf: tag => (tag === 'sun' ? { look: 'fsunrise', room: 'fam' } : tag === 'legs' ? NIGHT : BED), stage: (t, tag) => { hideCast(['dan', 'mia']); SET.useRoom22('fam');
    danFloor(t, { face: tag === 'sun' ? 'normal' : 'huge', lookAt: FWIN.c.clone() });
    SET.sleepOn22('mia', BO.mia, t + 0.7, { pillow: PY, face: tag === 'sun' ? 'closed' : 'scared', awake: tag !== 'sun', lookAt: tag === 'tap' ? bd(0.5, 1.6, -0.5) : undefined });
    if (tag === 'legs') { const F = famWin(); SET.winState22(KEYS.family, 'L', { lit: 0.25 }); LM.root.visible = true;
      LM.pose(LM.walkPose(t, { from: F.g.clone().addScaledVector(F.out, 6.2).addScaledVector(F.rt, -7.5), ry: Math.atan2(F.rt.x, F.rt.z) + PI, t0: ST(12) - 0.9, steps: 6, T: 1.6, L: 4.5 })); }
    if (tag === 'tap') { tapGlass(t, W(12, 'tapped') + 0.05); rimK(1.0); }   // hunt: 1.8 rim-lit the fingertip near-white (read as a white object, not a black finger)
    if (tag === 'sun') { SET.bedroom22({ dawn: sm(W(12, 'sun'), W(12, 'sun') + 0.6, t) }); walkPast(t, W(12, 'and') - 2.0, { from: bd(1, GYB, -12) }); }
    return {}; }, subs: [
    sp('legs', 0, (A, t) => { const F = famWin(), at = (o, r, y) => F.g.clone().addScaledVector(F.out, o).addScaledVector(F.rt, r).add(v3(0, y, 0)); return mv(at(22, 0.5, 1.4), at(2, -3.5, 10.5), at(21, -0.5, 1.5), at(2, -2.0, 10.5), ST(12), W(12, 'tapped'))(t); }, { drift: DS, wide: 50 }),
    sp('tap', 'tapped', (A, t) => mv(bd(0.88, 1.8, 0.4), bd(0.9, 1.9, -2.65), bd(0.88, 1.82, -0.12), bd(0.9, 1.9, -2.65), W(12, 'tapped'), W(12, 'and'))(t), { drift: DT, wide: 30 }),   // hunt: the fingertip ON the glass (measured bd(0.22, 2.22, -2.91)) and Mia's whole face (bd(1.6, 1.54, -2.39)) in one frame
    sp('sun', 'and', (A, t) => mv(bd(0.7, 0.6, 0.6), bd(0.7, 1.8, -2.8), bd(0.65, 0.7, 0.3), bd(0.7, 1.9, -2.8), W(12, 'and'), ST(13))(t), { drift: DT, wide: 30 }),   // hunt: Mia's face was cut by the right frame edge
  ] };
  // L13 THE WRONG THEORY: "I got it.": Daniel on the floor below the sill narrows his eyes up at the boards; "The boards hold us right
  // there": the WINDOW-HEIGHT lens, level at y 2.0 square to the back wall: the window band and both board head-rests line up in one
  // horizontal band (Mia asleep in hers, her head inside the band; Daniel's snapped board empty, its pillow in the band).
  LN[13] = { ...BED, stage: (t) => { hideCast(['dan', 'mia']); SET.useRoom22('fam');
    danFloor(t, { face: 'determined', lookAt: bd(-1.0, 1.9, -2.7) }); SET.sleepOn22('mia', BO.mia, t + 0.7, { pillow: PY, face: 'closed' }); return {}; }, subs: [
    sp('think', 0, (A, t) => mv(bd(-1.45, 2.05, -0.05), bd(-1.6, 0.55, -2.3), bd(-1.5, 1.95, -0.3), bd(-1.6, 0.6, -2.35), ST(13), W(13, 'the'))(t), { drift: DT, wide: 14 }),
    sp('band', 'the', (A, t) => mv(bd(-0.5, 2.0, 2.7), bd(-0.5, 2.0, -2.8), bd(-0.5, 2.05, 2.5), bd(-0.5, 2.05, -2.8), W(13, 'the'), ST(14))(t), { drift: DT, wide: 14 }),
  ] };
  // L14 Wednesday night: the friend's dad leans out of his upstairs window (east row z 92), big grin, thumbs up; "Big promotion
  // today!": close on the CLEAR YOUR DESK box on the sill beside him (CLUE 4: the note readable).
  const friend = (t) => { const k = KEYS.friend, Wn = SET.win22(k, 'L'); SET.winState22(k, 'L', { lit: 1, open: 1 });
    const sill = Wn.win.clone().addScaledVector(Wn.up, -Wn.h / 2).addScaledVector(Wn.out, 0.02);
    const r = SET.leanOut22('groom', { p: sill, n: Wn.out.clone() }, t, { floorY: Wn.floorY, winHalf: Wn.w / 2, wallOff: 0.06, face: 'grin' }); SET.thumbsUp22 && SET.thumbsUp22('groom', 'ArmR');
    const bx = T22.deskbox; if (bx) { bx.visible = true; if (r && r.box) bx.position.copy(r.box.p); else bx.position.copy(sill).addScaledVector(Wn.right, -0.45); bx.quaternion.copy(T22.H[k].obj.quaternion); }
    return Wn; };
  LN[14] = { ...NIGHT, stage: (t) => { hideCast(['groom']); friend(t); return {}; }, subs: [
    sp('dad', 0, (A, t) => { const Wn = SET.win22(KEYS.friend, 'L'); const c = Wn.win.clone(); return mv(c.clone().addScaledVector(Wn.out, 2.7).addScaledVector(Wn.right, 0.9).add(v3(0, -0.55, 0)), c.clone().add(v3(0, -0.15, 0)), c.clone().addScaledVector(Wn.out, 2.25).addScaledVector(Wn.right, 0.75).add(v3(0, -0.45, 0)), c.clone().add(v3(0, -0.1, 0)), ST(14), W(14, 'big'))(t); }, { drift: DS, wide: 40 }),   // hunt: the dad's face was ~4 % of the frame (porch roof filled the bottom half)
    // QA r1: from 2.4 m out the porch-roof gutter filled the bottom 30 % of the frame (a white slab); 2.0 m keeps the lens over the roof
    sp('box', 'big', (A, t) => { const b = T22.deskbox.getWorldPosition(v3()).add(v3(0, 0.25, 0)); const Wn = SET.win22(KEYS.friend, 'L'); return mv(b.clone().addScaledVector(Wn.out, 2.0).addScaledVector(Wn.right, 0.55).add(v3(0, -0.4, 0)), b, b.clone().addScaledVector(Wn.out, 1.7).addScaledVector(Wn.right, 0.45).add(v3(0, -0.33, 0)), b.clone().add(v3(0, 0.1, 0)), W(14, 'big'), ST(15))(t); }, { drift: DD, wide: 20 }),
  ] };
  // L15 "His window smashed.": the glass bursts OUTWARD ON 'smashed' (shatter22), crash-in; "Board gone. Straps still buckled.":
  // inside his room, the board gone, the empty BUCKLED strap loops swinging on the bare brackets (held to the end of the line).
  LN[15] = { lookOf: tag => (tag === 'room' ? { look: 'fbed', room: 'fr' } : NIGHT), stage: (t, tag) => { hideCast();
    if (tag === 'smash') { const k = KEYS.friend, Wn = SET.win22(k, 'L'); const ts = W(15, 'smashed'); SET.winState22(k, 'L', { lit: 1 - 0.7 * ramp(t, ts, 0.3), open: 1 }); SET.shatter22('house', { ...Wn, floorY: SET.MAP.Town22.y + 0.024 }, t, ts, { dir: 1 }); if (T22.deskbox) T22.deskbox.visible = false; }
    else { SET.useRoom22('fr'); SET.friendRoom22(t); }
    return {}; }, subs: [
    sp('smash', 0, (A, t) => { const Wn = SET.win22(KEYS.friend, 'L'); const c = Wn.win.clone(); return mv(c.clone().addScaledVector(Wn.out, 8).addScaledVector(Wn.right, 3).add(v3(0, -2.4, 0)), c.clone().add(v3(0, -0.8, 0)), c.clone().addScaledVector(Wn.out, 7).addScaledVector(Wn.right, 2.6).add(v3(0, -2.2, 0)), c.clone().add(v3(0, -0.7, 0)), ST(15), W(15, 'board'))(t); }, { drift: DS, wide: 30, beats: [crash([15, 'smashed'], 0.62)] }),
    sp('room', 'board', (A, t) => { const at = (x, y, z) => T22.rooms.fr.at(x, y, z); return mv(at(-0.75, 1.65, 0.3), at(-1.95, 1.4, -2.8), at(-1.05, 1.6, -0.4), at(-1.95, 1.35, -2.8), W(15, 'board'), ST(16))(t); }, { drift: DT, wide: 12 }),
  ] };
  // L16 Thursday by day: the Mayor on his crate with the megaphone, the crowd below; "I counted the empty windows. Seven.": an eased
  // pan along THE SEVEN dark windows of the north row (each a buckled strap loop inside), landing on the 7th ON 'seven'.
  const CROWD = VX.slice(6, 18).filter(id => !['v7', 'v14'].includes(id)).slice(0, 10);   // v7 / v14: their idle arms need the cast22 arm net (qa autofix)
  LN[16] = { ...DAY, stage: (t, tag) => { hideCast(tag === 'mayor' ? ['mayor', ...CROWD] : []); SET.seven22(t);
    if (tag === 'mayor') { const cr = T22.crate; const top = cr ? new THREE.Box3().setFromObject(cr).max.y : SET.MAP.Town22.y; const p = tn(-6.5, 0, -2.5);
      SET.megaphonePose21('mayor', p, PI, t, {}); CH.mayor.g.position.y += top - SET.footY('mayor'); CH.mayor.g.updateMatrixWorld(true); SET.qaState22('mayor', 'feet', cr);
      CROWD.forEach((id, j) => { const q = tn(-11.2 + (j % 5) * 2.4 + 1.2 * Math.floor(j / 5), 0, 3.2 + Math.floor(j / 5) * 2.2); st(id, q, ryTo(q, p), t + j * 0.5, 'normal'); }); }
    return {}; }, subs: [
    sp('mayor', 0, (A, t) => { const h = head('mayor'); return mv(h.clone().add(v3(2.2, 1.6, 8.6)), h.clone().add(v3(0, -1.5, 0)), h.clone().add(v3(1.2, 1.1, 5.0)), h.clone().add(v3(0, -1.0, 0)), ST(16), W(16, 'i'))(t); }, { drift: DD, wide: 30 }),   // hunt: the Mayor's face was tiny; the push now lands closer on his shout
    // a diagonal track along the north row: the open, emptied windows pass in perspective (the near one big), landing square-ish on the
    // 7th ON 'seven'
    sp('seven', 'i', (A, t) => { const ks = KEYS.seven, a = SET.win22(ks[0], 'L'), b = SET.win22(ks[ks.length - 1], 'L'), o = a.out.clone().setY(0).normalize(), ax = b.win.clone().sub(a.win).setY(0).normalize();
      const k = eio((t - W(16, 'i')) / (W(16, 'seven') - W(16, 'i'))), x0 = a.win.clone(), x1 = b.win.clone();
      const P0 = x0.clone().addScaledVector(ax, 1.0).addScaledVector(o, 5.8).setY(x0.y - 0.2), L0 = x0.clone().addScaledVector(ax, 13).setY(x0.y - 0.3);
      const P1 = x1.clone().addScaledVector(ax, -0.9).addScaledVector(o, 3.3).setY(x1.y - 0.55), L1 = x1.clone().setY(x1.y - 0.05);
      return { P: P0.lerp(P1, k), L: L0.lerp(L1, k) }; }, { drift: DS, wide: 50 }),
  ] };
  // L17 "That night, I broke the rule.": Daniel at Mia's board, both hands ON her chest buckle (reachAt), she is awake; "Mia and I lay
  // flat under the window": both flat on the floor under the sill (STAGING 1c), from the feet end, Mom + Dad asleep upright behind.
  LN[17] = { ...BED, stage: (t, tag) => { hideCast(['dan', 'mia', 'mom', 'dad']); SET.useRoom22('fam'); strapParents(t);
    if (tag === 'unbuckle') { SET.sleepOn22('mia', BO.mia, t + 0.7, { pillow: PY, face: 'scared', awake: true, lookAt: bd(0.6, 1.9, -1.6) }); straps('dan', false);
      const buckle = BO.mia.localToWorld(v3(0, 1.0, 0.5)), p = buckle.clone().add(v3(-0.66, 0, 0.52)).setY(bd(0, 0, 0).y); SET.stIn22('dan', p, ryTo(p, buckle), t, 'determined', {}); SET.reachW22('dan', 'ArmR', buckle, ramp(t, ST(17) + 0.2, 0.5)); SET.groundFeet('dan'); }
    else lieKids(t, { mia: 'scared', dan: 'determined', miaTurn: -0.2, danTurn: 0.2 });
    return {}; }, subs: [
    sp('unbuckle', 0, (A, t) => mv(bd(3.05, 1.72, -0.85), bd(1.2, 1.35, -2.0), bd(2.9, 1.7, -1.05), bd(1.2, 1.35, -2.0), ST(17), W(17, 'mia'))(t), { drift: DT, wide: 12 }),   // hunt: Daniel's face was turned away (profile): the lens swung toward the way he faces
    sp('lie', 'mia', (A, t) => mv(bd(0.1, 2.6, 1.45), bd(0, 0.5, -1.55), bd(0.0, 2.5, 1.15), bd(0, 0.45, -1.55), W(17, 'mia'), ST(18))(t), { drift: DT, wide: 12 }),
  ] };
  // L18 "Thud.": floor POV past the kids' feet up at the window; the eyeless head RISES into the glass (target eased up over Thud ->
  // 'his'), crash-in on 'thud'; "It looked around... and moved on.": the head yaws left / right (LM.lookAround), then slides away
  // sideways from 'and'. The head stays >= 2 m outside the glass (poseHeadAt target at room z -5.5).
  LN[18] = { ...BED, stage: (t, tag) => { hideCast(['dan', 'mia', 'mom', 'dad']); SET.useRoom22('fam'); strapParents(t); lieKids(t, { mia: 'scared', dan: 'scared' });
    const up = sm(W(18, 'thud'), W(18, 'his') + 0.3, t), off = sm(W(18, 'moved'), EN(18) + 0.6, t);
    const lk = LM.lookAround ? LM.lookAround(t, W(18, 'it'), 1) : [0, 0];
    headAt(t, bd(7.0 * off, lerp(-1.6, 2.2, up), -5.5), tag === 'look' ? lk : [0, 0]); SET.bedroom22({ shaft: 0 }); rimK(1.7); return {}; }, subs: [
    sp('thud', 0, (A, t) => mv(bd(0.25, 0.75, 0.15), bd(0.05, 2.75, -2.9), bd(0.18, 0.72, -0.1), bd(0.05, 2.8, -2.9), ST(18), W(18, 'it'))(t), { drift: DT, wide: 30, beats: [crash([18, 'thud'], 0.7)] }),
    sp('look', 'it', (A, t) => mv(bd(0.12, 2.05, 1.45), bd(0.12, 1.2, -3.2), bd(0.12, 2.0, 1.2), bd(0.12, 1.25, -3.2), W(18, 'it'), ST(19))(t), { drift: DT, wide: 30 }),   // hunt: Mia's head was cut by the right frame edge
  ] };
  // L19 "Mia, you asleep?": Daniel on the floor, whispering, from the feet end; "Her eyes were wide open. 'Yep.'": top-down close on
  // Mia, eyes HUGE and wide open (face 'yep').
  LN[19] = { ...BED, stage: (t) => { hideCast(['dan', 'mia', 'mom', 'dad']); SET.useRoom22('fam'); strapParents(t); lieKids(t, { mia: 'yep', dan: 'whisper', danAt: MIA_P.clone().add(v3(0, 0.3, -0.6)), miaTurn: 0 }); return {}; }, subs: [
    sp('ask', 0, (A, t) => mv(bd(0.05, 2.45, 0.95), bd(0.08, 0.35, -1.35), bd(0.0, 2.35, 0.7), bd(0.08, 0.35, -1.35), ST(19), W(19, 'her'))(t), { drift: DT, wide: 12 }),   // hunt: Mia's head near the right frame edge
    sp('eyes', 'her', (A, t) => { const h = head('mia'); return mv(h.clone().add(v3(0.03, 1.3, 0.62)), h.clone().add(v3(0, 0, 0.12)), h.clone().add(v3(0.03, 1.12, 0.52)), h.clone().add(v3(0, 0, 0.12)), W(19, 'her'), ST(20))(t); }, { drift: DT, wide: 12, fov: 60 }),
  ] };
  // L20 "CRASH.": the window bursts INWARD ON 'crash' (shatter22 dir -1, the sash gone from that frame on, eased glass fade), crash-in;
  // "Black fingers grabbed her": the hand through the open window, fingers reaching down past the sill (LM.reachPose into the
  // bedroom window, u 0 -> 1 'black' -> 'grabbed'); "right off the floor": the two-finger hold CLOSES round Mia (0.35 s from 'grabbed')
  // and only then lifts her (0.6 s); Daniel flat beside her, untouched. Lens: low from the feet end, the window out of the top of frame
  // (the arm crossing the wall is NOT shown: rv22grab s14, see docs section 4).
  // "Black fingers": the same crouch as the grab, the hand sliding in through the burst window (reachPose, u 0 -> 1)
  const bedReach = (t, u) => { LM.root.visible = true; const base = crouchBase(GRABHEAD());
    LM.pose(LM.reachPose({ base, side: 'R', win: { c: FWIN.c.clone(), n: FWIN.out.clone(), w: FWIN.w, h: FWIN.h }, depth: 1.5 }, u)); };
  // the Long Man CROUCHED beside the bedroom window (the headAt crouch): the head outside, right of the opening, the left hand on the
  // street, so the right shoulder sits low and the forearm passes the opening near-level (not steeply down through the wall above it)
  const crouchBase = (hd) => { const feet = { L: v3(3.4, 0, -1.6), R: v3(-3.4, 0, -1.6) };
    const handL = { at: hd.clone().add(v3(3.6, 0, -1.5)).setY(bd(0, GYB + 0.35, 0).y), pole: v3(1, 1, 0), hand: { f: v3(0.83, 0, 0.55).normalize(), n: v3(0, -1, 0) }, fingers: [[0.04, 0.02, 0.02], [0.04, 0.02, 0.02], [0.04, 0.02, 0.02], [0.04, 0.02, 0.02]], spread: 0.5, thumb: -0.25 };
    const r = LM.poseHeadAt({ p: hd.clone().setY(bd(0, GYB, 0).y).add(v3(0, 0, -7)), ry: PI, hip: 1.25, spine: 0.6, neck: 0.3, kneeOut: 0.85, head: [0.25, -0.3], arms: { L: handL } }, hd, feet);
    return { ...r.o, legs: { L: r.o.p.clone().add(feet.L), R: r.o.p.clone().add(feet.R) } }; };
  const GRABHEAD = () => bd(1.55, 4.4, -15.6);   // measured: the right forearm crosses the wall plane inside the opening, near-level
  // QA gate r1: the original crouch (GRABHEAD) could not reach Mia: the arm stopped at full stretch and the finger ring stayed 2.9 m
  // short, OUTSIDE the window, while Mia rose alone in the room (fingers 0.7 m from her, every frame of the grab). The crouch now sits
  // 2.6 m nearer the house, the palm turned to the room (n), so the wrist is just inside the opening (x 0, 0.43 m in from the wall)
  // and the index wraps her waist (finger-to-torso 3-4 cm, Daniel 0.1 m+ clear). Mia is eased into the hold (0 -> 0.3 s) while the
  // open hand comes in from 0.45 m behind + above her (0.05 -> 0.35 s: her head swings up clear of the thumb), THEN the fingers close
  // (0.3 -> 0.55 s: measured every frame, no finger inside her), then the lift (0.55 -> 1.15 s). The forearm crosses the wall just
  // under the sill (out of this lens: the hand covers it).
  const bedHold = (t, t0) => { const up = sm(t0, t0 + 0.3, t), ap = sm(t0 + 0.05, t0 + 0.35, t), cl = sm(t0 + 0.3, t0 + 0.55, t), lift = sm(t0 + 0.55, t0 + 1.15, t);
    const C = MIA_P.clone().add(v3(0, lerp(0.95, 1.45, lift), -0.12)), n = v3(-0.178, 0, 0.986).normalize();
    LM.root.visible = true; const base = crouchBase(GRABHEAD().add(v3(0, 0, 2.6)));
    const H = LM.holdArm('R', C.clone().addScaledVector(n, -0.4 * (1 - ap)).add(v3(0, 0.2 * (1 - ap), 0)), n, { close: lerp(0.15, 1, cl), ...HOLD }); LM.pose({ ...base, arms: { R: { ...H, pole: v3(0, -1, 0) }, L: base.arms.L } });
    SET.mix22(['mia'], up, () => SET.floorLie22('mia', MIA_P, HEADDIR, t, { face: 'fright', surf: floorM }),
      () => SET.grabbed22('mia', C, LM.bodyRy(n), t, { anchor: 'torso', arms: 'up', kick: 0.3 * lift, face: 'fright' }));
    CH.mia.setFace('fright'); SET.qaState22('mia', up > 0.02 ? 'air' : 'lie', up > 0.02 ? null : floorM); if (up > 0) LM.root.userData.qaHeldBy = 'mia';
    return C; };
  LN[20] = { ...BED, stage: (t, tag) => { hideCast(['dan', 'mia', 'mom', 'dad']); SET.useRoom22('fam'); strapParents(t); const tc = W(20, 'crash');
    SET.bedroom22({ glass: t < tc ? 1 : 0, shaft: 0.6 }); SET.shatter22('bed', SET.bedWin22('fam'), t, tc, { dir: -1 });
    lieKids(t, { mia: 'fright', dan: 'scared', miaAt: FWIN.c.clone(), danAt: tag === 'grab' ? MIA_P.clone().add(v3(0, 1.2, 0)) : FWIN.c.clone() });
    if (tag === 'fingers') { bedReach(t, sm(W(20, 'black') - 0.3, W(20, 'black') + 0.25, t)); rimK(1.2); }
    if (tag === 'grab') { bedHold(t, W(20, 'grabbed')); rimK(1.0); }
    return {}; }, subs: [
    sp('crash', 0, (A, t) => mv(bd(0.35, 0.8, 0.25), bd(0.1, 2.7, -2.85), bd(0.28, 0.78, 0.0), bd(0.1, 2.75, -2.85), ST(20), W(20, 'black'))(t), { drift: DT, wide: 12, beats: [crash([20, 'crash'], 0.7)] }),
    sp('fingers', 'black', (A, t) => mv(bd(1.35, 2.05, 1.6), bd(0.2, 1.25, -2.4), bd(1.25, 2.0, 1.4), bd(0.2, 1.25, -2.4), W(20, 'black'), W(20, 'grabbed'))(t), { drift: DT, wide: 30 }),
    sp('grab', 'grabbed', (A, t) => mv(bd(3.35, 1.9, 1.55), bd(0.35, 1.05, -1.6), bd(3.25, 1.9, 1.35), bd(0.35, 1.4, -1.7), W(20, 'grabbed'), ST(21))(t), { drift: DT, wide: 14, beats: [crash([20, 'grabbed'], 0.62)] }),
  ] };
  // L21 "I grabbed her ankle.": outside the family window, the hand drawing Mia out, Daniel on her LEFT ankle (both hands clamp the
  // leg: ankleHang22, qaAllow22); "The hand yanked us both up over the rooftops": the high hold, the arm up, the rooftops below, crash
  // on 'yanked'.
  const outWin = (t) => { const fw = SET.win22(KEYS.family, 'L'); const out = fw.out.clone().setY(0).normalize(); const C = fw.win.clone().addScaledVector(out, 2.6).add(v3(0, 1.2 + 1.2 * sm(ST(21), W(21, 'the'), t), 0));
    const p = fw.win.clone().addScaledVector(out, 13).setY(SET.MAP.Town22.y + 0.02), ry = Math.atan2(out.x, out.z), rt = fw.right.clone().setY(0).normalize(), n = rt.clone();
    const base = { p, ry, drop: -1.6, hip: 0.45, spine: 0.3, neck: 0.1, head: [0.45, 0], legs: { L: p.clone().addScaledVector(out, 1.2).addScaledVector(rt, 1.6), R: p.clone().addScaledVector(out, -0.8).addScaledVector(rt, -1.4) } };
    const H = LM.holdArm('R', C, n, { close: 1, ...HOLD }); LM.root.visible = true; LM.pose({ ...base, arms: { R: H, L: { atRel: v3(-2, -15, 1), curl: 0.5 } } }); return { C, n, ry: LM.bodyRy(n), out, rt }; };
  LN[21] = { lookOf: tag => (tag === 'yank' ? FLY : NIGHT), stage: (t, tag) => { hideCast(['dan', 'mia']);
    if (tag === 'ankle') { const o = outWin(t); CUR = o; people(o, t, { kick: 0.5, danFace: 'brave', relL: 1 - sm(W(21, 'ankle') + 0.1, W(21, 'ankle') + 0.6, t) }); SET.winState22(KEYS.family, 'L', { lit: 0.4, open: 1 }); }
    else { CUR = highHold(t, { lower: 6 * (1 - sm(W(21, 'yanked') - 0.1, ST(22), t)) }); people(CUR, t, { kick: 0.5 }); }
    return {}; }, subs: [
    // hunt: he grabs with his RIGHT hand first, the left hand joins from 'ankle' (danHang relL 1 -> 0, done before the cut); a front
    // lens a little above (her face clear of the finger loop; the original lens had the finger across her face)
    sp('ankle', 0, kidsMv([4.4, 0.9, 0.55, 0.55], [3.9, 0.7, 0.5, 0.55], ST(21), W(21, 'the')), { drift: DD, wide: 40 }),
    sp('yank', 'the', kidsMv([6.5, 2.2, 3.0, 0.5], [5.8, 2.0, 2.6, 0.5], W(21, 'the'), ST(22)), { drift: DF, wide: 60, beats: [crash([21, 'yanked'], 0.65)] }),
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
  LN[23] = { ...FLY, stage: (t, tag) => { hideCast(['dan', 'mia']); CUR = highHold(t); people(CUR, t, { miaFace: tag === 'fine' ? 'fake' : 'fright', danFace: 'scared' }); return {}; }, subs: [
    sp('ask', 0, kidsMv([3.6, 1.0, -0.5, 0.6], [3.2, 0.8, -0.45, 0.6], ST(23), W(23, 'she')), { drift: DD, wide: 40, fov: 75 }),
    sp('fine', 'she', kidsMv([2.7, -0.6, -0.35, 0.35], [2.4, -0.5, -0.3, 0.35], W(23, 'she'), ST(24)), { drift: DD, wide: 40, fov: 75 }),
  ] };
  // L24 "The fingers squeezed.": the hand close, squeeze 0 -> 1 eased from 'squeezed' (the loop meets her hips, never enters: holdArm),
  // crash-in; "My hands were slipping.": Daniel's hands slide down onto her shoe (slide 0 -> 1, eased over the clause).
  LN[24] = { ...FLY, stage: (t, tag) => { hideCast(['dan', 'mia']); CUR = highHold(t, { squeeze: ramp(t, W(24, 'squeezed'), 0.35) });
    people(CUR, t, { miaFace: 'fright', danFace: 'scared', slide: sm(W(24, 'my'), W(24, 'slipping'), t), relL: sm(W(24, 'slipping'), W(24, 'slipping') + 0.6, t) }); return {}; }, subs: [
    sp('squeeze', 0, atCmv([3.4, -1.2, 0.55, [0, 0, 0.05]], [3.0, -1.05, 0.5, [0, 0, 0.05]], ST(24), W(24, 'my')), { drift: DD, wide: 40, fov: 75, beats: [crash([24, 'squeezed'], 0.65)] }),   // hunt: on the hold itself, a little above (the closing fingers sat hidden behind Daniel's head)
    // the grip from behind-above his shoulder: both hands on her ankles, sliding down onto the shoes
    // verify: a 3/4 two-shot from Daniel's front-left (his face + glasses, his arms up ON her shoes, Mia's face whole above him):
    // the old front lens hid both hands behind his head, and either cut Mia's face at the top edge or (pushed in) his own
    sp('slip', 'my', (A, t) => { const q = CH.dan.g.getWorldQuaternion(new THREE.Quaternion()), F = v3(0, 0, -1).applyQuaternion(q).setY(0).normalize(), R = v3().crossVectors(F, v3(0, 1, 0)).normalize();
      const M = head('dan').lerp(head('mia'), 0.5), e = eio((t - W(24, 'my')) / (ST(25) - W(24, 'my')));
      return { P: M.clone().addScaledVector(F, lerp(1.6, 1.5, e)).addScaledVector(R, lerp(-2.3, -2.15, e)).add(v3(0, -0.3, 0)), L: M.clone().add(v3(0, -0.5, 0)) }; }, { drift: DD, wide: 40, fov: 75 }),
  ] };


  // ------------------------------------------------------------------------------------------------ install (as sl22.js)
  const LINES = [12, 24], shots = {}, sub = {};
  for (let i = LINES[0]; i <= LINES[1]; i++) sub[i] = LN[i].subs.map(s => { const o = { ...s }; delete o.lens; delete o.wide; o.P = [0, 0, 0]; o.L = [0, 0, -1]; return o; });
  for (let i = LINES[0]; i <= LINES[1]; i++) {
    const ln = LN[i];
    shots[i] = (u, tt) => {
      const tag = E.CUR.tag || ln.subs[0].tag; let spec = ln.subs.find(q => q.tag === tag);
      if (!spec) spec = ln.subs[0];
      // the engine's segment holds the sub-shot object it reads P / L from
      const SB = (E.CUR.sub && E.CUR.sub.s && E.CUR.sub.s.tag === spec.tag) ? E.CUR.sub.s : sub[i].find(q => q.tag === spec.tag);
      const t = E.CUR.T ?? tt ?? E.T;
      const lk = ln.lookOf ? ln.lookOf(spec.tag) : ln;
      // the engine's sound dry run (60 Hz over the whole cut, before READY) only needs the lens: skip the poses there
      const dry = !window.READY;
      LM.reset(); LM.root.visible = false; rimK(0.55); LM.root.userData.qaHeldBy = null; if (T22.bread) T22.bread.visible = false; if (T22.deskbox) T22.deskbox.visible = false;
      SET.stone22({}); SET.bedroom22({}); if (SET.nightcap22) SET.nightcap22(false); if (SET.awning22) SET.awning22(0);
      let A = {};
      if (!dry) A = ln.stage(t, spec.tag) || {};
      let P, L; try { ({ P, L } = spec.lens(A, t)); } catch (e) { if (!dry) throw e; P = tn(0, 2, 10); L = tn(0, 2, 0); }
      if (!lk.room) { const g1 = SET.gy(P.x, P.z); if (g1 !== undefined && g1 !== null && P.y < g1 + 0.35) P.y = g1 + 0.35; }
      look(lk.look, L);
      // night luma >= 60: the air / flight frames are mostly black sky (docs/shotlist.md 1.3): lift their exposure
      { const lift = lk.look === 'fflight' ? 1.65 : (lk.look === 'fnight' && i === 21) ? 1.15 : 1; if (lift !== 1) E.renderer.toneMappingExposure *= lift; }
      shadowWide(spec.wide || 30);
      SB.P = P.toArray(); SB.L = L.toArray();
      cam();
      if (!dry) chk(i + spec.tag, 't', t.toFixed(2), 'P', f3(P), 'L', f3(L));
    };
  }
  return { lines: LINES, shots, sub };
}
export default function act2(E) { return build(E); }
