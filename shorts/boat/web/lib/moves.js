// lib/moves.js: locomotion and big full-body actions for the R6 rigs in web/scene.js.
//
// Every move is a PURE function of local time that returns a move descriptor (plain data, no side effects):
//   {
//     base: [[clip, time, w, s, only], ...]  R6 clips sampled first (H.clip), e.g. the walk legs
//     aim:  [[bone, x, y, z, w], ...]         pose-to-pose absolute joint targets (H.aim; w may overshoot from a spring)
//     rot:  [[bone, x, y, z], ...]            additive joint rotations on top (H.rot)
//     hip:  phi                               bend the upper body forward at the hips by phi (rad), legs stay put
//     body: { x, y, z, rx, ry, rz, pivot }    whole-body offset (studs, rig-root frame: +y up, -z = forward) and rotation
//                                             (rad; rx < 0 pitches forward, as the Torso joint does) about `pivot` (studs,
//                                             default the torso centre [0, 3, 0]; feet = [0, 0, 0])
//     fwd, side, lift                         root displacement in SCENE units along the character's heading (fwd), its
//                                             right (side) and up (lift)
//     yaw                                     extra heading (rad, added to the root's rotation.y)
//     face, mouth                             suggested face key at this instant (snaps in 1 frame) and a mouth-open flap flag
//   }
// applyMove(B, g, m, H, w, root) writes a descriptor into the pose buffer B (ch.B in scene.js) and the root group g.
// H = { THREE, clip, aim, rot, CLIPS } are scene.js's own helpers, passed in so this file needs no globals.
// Joint conventions (scene.js): rotation.x > 0 swings an arm / leg forward; Head x > 0 looks up; Torso x < 0 leans
// forward; ArmR z > 0 / ArmL z < 0 raise the arm sideways. The rig in studs: torso centre 3 above the soles, hips at 2,
// shoulders at 3.5 (arms reach 1.5 below the joint), legs 2 long. Scene units = studs * ch.sc (about 0.38-0.41).
// Character forward is local -Z: a root with rotation.y = ry faces world (-sin ry, 0, -cos ry).
//
// FIX_PLAN B (Roblox feel): locomotion plays the R6 clips at the Roblox cadence (clip rate = WalkSpeed / 14.5, never slowed
// to fit the ground covered: the feet skate, as in the references); every keyed action is a TWEEN (tw(), the Roblox
// EasingStyle set) that lands in 2-9 frames and then holds dead still. No springs, no overshoot, no anticipation on bodies.

const PI = Math.PI, TAU = 2 * PI;
const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
const lerp = (a, b, u) => a + (b - a) * u;
const ease = u => u * u * (3 - 2 * u);
const seg = (x, a, b) => clamp((x - a) / (b - a));
const easeOut = u => 1 - (1 - u) * (1 - u);
const easeIn = u => u * u;
export function spr(x, f = 6, z = 0.45) { // damped spring step 0 -> 1 with overshoot (same as scene.js)
  if (x <= 0) return 0; const w = TAU * f, wd = w * Math.sqrt(1 - z * z);
  return 1 - Math.exp(-z * w * x) * (Math.cos(wd * x) + z * w / wd * Math.sin(wd * x));
}
function hash(a, b) { const x = Math.sin(a * 127.1 + b * 311.7) * 43758.5453; return x - Math.floor(x); }

// ---------------------------------------------------------------------------------------------------------------
// tweens (Roblox TweenService / Moon Animator easing): pose-to-pose, then hold
// ---------------------------------------------------------------------------------------------------------------
const c1 = 1.70158, c2 = c1 * 1.525;
export const EASE = {
  linear: u => u, constant: u => (u >= 1 ? 1 : 0),                       // constant = a step at the END of the tween (Roblox)
  quadIn: u => u * u, quadOut: u => 1 - (1 - u) * (1 - u), quadInOut: u => (u < 0.5 ? 2 * u * u : 1 - 2 * (1 - u) * (1 - u)),
  sineIn: u => 1 - Math.cos(u * PI / 2), sineOut: u => Math.sin(u * PI / 2), sineInOut: u => 0.5 - 0.5 * Math.cos(PI * u),
  backIn: u => (c1 + 1) * u * u * u - c1 * u * u, backOut: u => 1 + (c1 + 1) * (u - 1) ** 3 + c1 * (u - 1) ** 2,
  backInOut: u => (u < 0.5 ? ((2 * u) ** 2 * ((c2 + 1) * 2 * u - c2)) / 2 : ((2 * u - 2) ** 2 * ((c2 + 1) * (u * 2 - 2) + c2) + 2) / 2),
};
// 0 before t0, eased 0 -> 1 over d seconds, then exactly 1 (held). style: a key of EASE (default quadOut).
// Defaults for one action (measured, ANIM_DIAG §1): punch 0.07, point / raise 0.2-0.3, head snap 1 frame (0.033), a 180
// degree turn 0.4 (linear), hug approach 0.25, push flight 0.27 (linear).
export function tw(t, t0 = 0, d = 0.2, style = 'quadOut') {
  if (t <= t0) return 0; if (d <= 0 || t >= t0 + d) return 1; return (EASE[style] || EASE.quadOut)((t - t0) / d);
}
// in, hold, out: tw up at t0 over d, held, tw down at t1 over dOut (t1 undefined = never)
export function twIO(t, t0, t1, d = 0.2, dOut = d, style = 'quadOut') {
  return tw(t, t0, d, style) * (t1 === undefined || t1 === null ? 1 : 1 - tw(t, t1, dOut, style));
}
// keyed values: ks = [[t, v], [t, v, style], ...] sorted (v a number or an array); the segment INTO key i uses key i's style.
// Before the first key: its value; after the last: held.
export function keys(t, ks, style = 'quadOut') {
  if (!ks.length) return 0; if (t <= ks[0][0]) return ks[0][1];
  let i = 1; while (i < ks.length && ks[i][0] < t) i++;
  if (i >= ks.length) return ks[ks.length - 1][1];
  const [t0, a] = ks[i - 1], [t1, b, st] = ks[i], u = tw(t, t0, t1 - t0, st || style);
  return Array.isArray(a) ? a.map((x, j) => lerp(x, b[j], u)) : lerp(a, b, u);
}

// ---------------------------------------------------------------------------------------------------------------
// Roblox cadence
// ---------------------------------------------------------------------------------------------------------------
// Humanoid speeds in scene units / s (11 / 16 / 22 studs/s at AV_SCALE 0.407). Story builders: move people at these speeds.
export const ROBLOX_SPEED = { walk: 4.6, jog: 6.5, run: 9.0 }; // scene u/s for an adult (sc 0.407); cadence() scales them by sc
export const RATE_DIV = 14.5; // R6 Animate: the walk clip plays at WalkSpeed (studs/s) / 14.5
// Clip cycles completed for a gait. o: { dist (ground covered so far, scene units), v (the authored ground speed, u/s;
// default the gait's Roblox speed), sc (ch.sc), len (clip length, s), gait ('walk' | 'jog' | 'run'), ph (phase, cycles) }.
// The clip runs at rate max(v, ROBLOX_SPEED[gait]) / (sc * 14.5): a shot that moves someone slower than Roblox still steps at
// the Roblox cadence (one walk cycle ~0.86 s, one run cycle ~0.44 s) and the feet skate, exactly like the references.
// Never slow the cycle to fit the ground covered.
export function cadence(o = {}) {
  const sc = o.sc || 0.407, len = o.len ?? 0.667, V = (ROBLOX_SPEED[o.gait || 'walk'] || ROBLOX_SPEED.walk) * sc / 0.407; // same studs/s for every size
  if (o.dist === undefined) return (o.t || 0) * V / (sc * RATE_DIV * len) + (o.ph || 0); // time-driven (no ground info)
  const v = Math.max(o.v ?? V, 1e-3), k = Math.max(1, V / v);
  return o.dist * k / (RATE_DIV * len * sc) + (o.ph || 0);
}
// the cycle period (s) of a gait at its Roblox speed (walk 0.86 s, jog 0.60 s, run 0.44 s for an adult at sc 0.407)
export const cyclePeriod = (gait = 'walk', sc = 0.407, len = 0.667) => RATE_DIV * len * 0.407 / (ROBLOX_SPEED[gait] || ROBLOX_SPEED.walk); // any size

// world AABB of a posed character (interface 3, read by the camera lint): ch = scene CH[id]; THREE passed in
export function bodyBox(ch, THREE, out = null) {
  const b = out || new THREE.Box3(); if (!ch || !ch.g) return b.makeEmpty();
  ch.g.updateMatrixWorld(true); b.setFromObject(ch.g); return b;
}
// ---------------------------------------------------------------------------------------------------------------
// prop weld (B7): register a held prop for THIS frame; scene.js puts its `Grip` empty on the hand's R6 grip after every pose
// (the end of lookPass), so breathing, look turns and moves never leave it behind. Call it every frame the prop is held.
//   MV.weld(ob, 'mia', 'R', { flip, ry, s, off })   ob = a THREE object (any parent); id = a CH id; side 'R' | 'L'
const WELD = [];
export function weld(ob, id, side = 'R', o = {}) { if (ob) WELD.push({ ob, id: typeof id === 'string' ? id : id.id, side, o }); return ob; }
export function weldList() { const L = WELD.slice(); WELD.length = 0; return L; }

export const RIG = { torsoY: 3, hipY: 2, legLen: 2, armReach: 1.5, shoulderY: 3.5 };

const empty = () => ({ base: [], aim: [], rot: [], hip: 0, body: null, fwd: 0, side: 0, lift: 0, yaw: 0, face: null, mouth: false });

// ---------------------------------------------------------------------------------------------------------------
// applying and mixing
// ---------------------------------------------------------------------------------------------------------------
let _T = null; const S = {}; // scratch THREE objects, made on first use from H.THREE
function scratch(THREE) {
  if (_T === THREE) return S; _T = THREE;
  S.q = new THREE.Quaternion(); S.e = new THREE.Euler(); S.v = new THREE.Vector3(); S.pv = new THREE.Vector3(); S.b = new THREE.Vector3();
  S.up = new THREE.Vector3(0, -1, 0); S.d = new THREE.Vector3(); return S;
}
// Write move m into pose buffer B (and root group g) with weight w (0..1).
// root (optional) = { x, y, z, ry } places g first (scene units); without it the move is added on top of where S() put g.
export function applyMove(B, g, m, H, w = 1, root = null) {
  if (!m || w <= 0) return;
  const s = scratch(H.THREE);
  for (const [name, time, cw = 1, cs = 1, only = null] of m.base || []) H.clip(B, name, time, cw * w, cs, only);
  for (const [k, x, y, z, aw = 1] of m.aim || []) H.aim(B, k, x, y, z, aw * w);
  for (const [k, x, y, z] of m.rot || []) H.rot(B, k, x * w, y * w, z * w);
  if (m.hip) hipBend(B, m.hip * w, s);
  const b = m.body;
  if (b) {
    const rx = (b.rx || 0) * w, ry = (b.ry || 0) * w, rz = (b.rz || 0) * w;
    if (rx || ry || rz) { // rotate the whole rig about the pivot: q' = R q, joint' = pivot + R (joint - pivot)
      const pv = b.pivot || [0, RIG.torsoY, 0];
      s.q.setFromEuler(s.e.set(rx, ry, rz, 'YXZ'));
      s.pv.set(pv[0], pv[1], pv[2]);
      s.v.set(0, RIG.torsoY, 0).add(B.Torso.p).sub(s.pv).applyQuaternion(s.q).add(s.pv); // new joint position
      B.Torso.p.copy(s.v).sub(s.b.set(0, RIG.torsoY, 0));
      B.Torso.q.premultiply(s.q);
    }
    B.Torso.p.x += (b.x || 0) * w; B.Torso.p.y += (b.y || 0) * w; B.Torso.p.z += (b.z || 0) * w;
  }
  if (root) { g.position.set(root.x || 0, root.y || 0, root.z || 0); g.rotation.y = root.ry || 0; }
  const ry = g.rotation.y, f = (m.fwd || 0) * w, sd = (m.side || 0) * w;
  if (f || sd) { const fx = -Math.sin(ry), fz = -Math.cos(ry); g.position.x += fx * f - fz * sd; g.position.z += fz * f + fx * sd; }
  g.position.y += (m.lift || 0) * w;
  g.rotation.y += (m.yaw || 0) * w;
}
// bend the upper body forward by phi at the hips: the torso (and everything on it) turns about the hip line, the legs
// are turned back so they stay where they were
function hipBend(B, phi, s) {
  s.q.setFromEuler(s.e.set(-phi, 0, 0, 'XYZ'));
  // pivot at the hips: (0, -1, 0) in the torso joint's frame, i.e. joint p += pivot - R pivot (R applied after the current q)
  s.v.set(0, -1, 0).applyQuaternion(B.Torso.q); // current hip offset from the torso centre
  s.d.copy(s.v).applyQuaternion(s.q);
  B.Torso.p.add(s.v).sub(s.d);
  B.Torso.q.premultiply(s.q);
  s.q.setFromEuler(s.e.set(phi, 0, 0, 'XYZ'));
  B.LegL.q.premultiply(s.q); B.LegR.q.premultiply(s.q);
}
// blend two descriptors: u = 0 -> a, 1 -> b (for cross-fading between moves; clips and aims slerp, the rest lerp)
export function mix(a, b, u) {
  u = clamp(u); if (u <= 0) return a; if (u >= 1) return b;
  const o = empty();
  o.base = [...(a.base || []), ...(b.base || []).map(([n, t, w = 1, s = 1, on = null]) => [n, t, w * u, s, on])];
  o.aim = [...(a.aim || []).map(([k, x, y, z, w = 1]) => [k, x, y, z, w]), ...(b.aim || []).map(([k, x, y, z, w = 1]) => [k, x, y, z, w * u])];
  o.rot = [...(a.rot || []).map(([k, x, y, z]) => [k, x * (1 - u), y * (1 - u), z * (1 - u)]), ...(b.rot || []).map(([k, x, y, z]) => [k, x * u, y * u, z * u])];
  o.hip = lerp(a.hip || 0, b.hip || 0, u);
  if (a.body || b.body) {
    const A = a.body || {}, Bb = b.body || {}, L = k => lerp(A[k] || 0, Bb[k] || 0, u);
    o.body = { x: L('x'), y: L('y'), z: L('z'), rx: L('rx'), ry: L('ry'), rz: L('rz'), pivot: (u < 0.5 ? A.pivot : Bb.pivot) || A.pivot || Bb.pivot };
  }
  for (const k of ['fwd', 'side', 'lift', 'yaw']) o[k] = lerp(a[k] || 0, b[k] || 0, u);
  o.face = u < 0.5 ? a.face : b.face; o.mouth = u < 0.5 ? a.mouth : b.mouth;
  return o;
}
// concatenate layers (a then b, both at full weight): e.g. walk legs + a point on top
export function layer(...ms) {
  const o = empty();
  for (const m of ms) if (m) {
    o.base.push(...(m.base || [])); o.aim.push(...(m.aim || [])); o.rot.push(...(m.rot || [])); o.hip += m.hip || 0;
    if (m.body) { o.body = o.body || { x: 0, y: 0, z: 0, rx: 0, ry: 0, rz: 0 }; for (const k of ['x', 'y', 'z', 'rx', 'ry', 'rz']) o.body[k] += m.body[k] || 0; if (m.body.pivot) o.body.pivot = m.body.pivot; }
    for (const k of ['fwd', 'side', 'lift', 'yaw']) o[k] += m[k] || 0;
    if (m.face) o.face = m.face; if (m.mouth) o.mouth = true;
  }
  return o;
}

// ---------------------------------------------------------------------------------------------------------------
// locomotion
// ---------------------------------------------------------------------------------------------------------------
// ground covered by one cycle of a locomotion clip (scene units) at amplitude s
export function strideOf(CLIPS, name, sc, s = 1) { const c = CLIPS && CLIPS[name]; return c && c.stride ? c.stride * Math.max(0.35, Math.min(s, 1.3)) * sc : 1.6 * sc * s; }
// the speed (scene units / s) at which a clip's cycle takes `period` s: the reference walk is 0.85-0.9 s per cycle
export function natSpeed(CLIPS, name, sc, period = 0.88, s = 1) { return strideOf(CLIPS, name, sc, s) / period; }

// idle base (the R6 idle clip, slowed like scene.js does)
export function idleBase(t, o = {}) { const m = empty(); m.base.push(['idle', t * 0.6 + (o.ph || 0) * 7]); return m; }

// walk: the R6 walk clip at the Roblox cadence (see cadence(): never slower than ROBLOX_SPEED.walk). No head sway, no bob
// (the R6 walk has neither). o: { dist (scene units walked), v (the authored speed, u/s), sc, ph, amp (0.75 = the clip as
// keyed), sad, w (0..1: 0 = standing idle, for starts / stops), clips, t }
export function walkCycle(o) {
  const m = empty(), s = (o.amp ?? 0.75) / 0.75, c = o.clips && o.clips.walk, w = o.w ?? 1;
  const cyc = cadence({ dist: o.dist || 0, v: o.v, sc: o.sc || 0.4, len: c ? c.len : 0.667, gait: 'walk', ph: o.ph });
  if (w < 1) m.base.push(['idle', (o.t || 0) + (o.ph || 0) * 7, 1]);
  if (c) m.base.push(['walk', cyc * c.len, w, s]);
  else { const a = 0.75 * s * w, x = Math.sin(cyc * TAU); m.rot.push(['LegL', -x * a, 0, 0], ['LegR', x * a, 0, 0], ['ArmL', x * a, 0, 0], ['ArmR', -x * a, 0, 0]); }
  if (o.sad) { m.base.push(['sadwalk', (o.t || 0) * 0.9 + (o.ph || 0) * 4, 0.85 * w, 1, ['ArmL', 'ArmR', 'Head', 'Torso']]); m.rot.push(['Head', 0.12 * w, 0, 0]); }
  m.cyc = cyc; m.verb = w > 0.05 ? 'walk' : null; return m;
}

// run / sprint (ref v3 91.5 s): the same R6 walk clip played fast (one cycle ~0.44 s at ROBLOX_SPEED.run), the arms pumping
// forward at chest height (the clip's swing plus a forward offset), the legs a little smaller than the walk, a small lean,
// a small bob. o: { dist (scene units covered), v (authored speed), sc, ph, amp (1 = sprint; scales the arm pump), gait ('run'
// default, 'jog' = 0.6 s cycles), w, clips, lean (1), t }
export function sprint(o) {
  const m = empty(), a = o.amp ?? 1, w = o.w ?? 1, sc = o.sc || 0.4, c = o.clips && o.clips.walk, len = c ? c.len : 0.667;
  const cyc = cadence({ dist: o.dist || 0, v: o.v, sc, len, gait: o.gait || 'run', ph: o.ph }), sn = Math.sin(cyc * TAU);
  if (w < 1) m.base.push(['idle', (o.t || 0) + (o.ph || 0) * 7, 1]);
  if (c) m.base.push(['walk', cyc * len, w, 0.8, ['LegL', 'LegR', 'Torso', 'Head']], ['walk', cyc * len, w, 1.0, ['ArmL', 'ArmR']]);
  else m.rot.push(['LegL', -sn * 0.6 * w, 0, 0], ['LegR', sn * 0.6 * w, 0, 0], ['ArmL', sn * 0.9 * w, 0, 0], ['ArmR', -sn * 0.9 * w, 0, 0]);
  m.rot.push(['ArmL', 0.15 * a * w, 0, 0], ['ArmR', 0.15 * a * w, 0, 0]); // pump: forward to chest height, back past the hip
  const lean = (o.lean ?? 1) * 0.15 * w;
  m.body = { rx: -lean, pivot: [0, 0, 0], y: Math.abs(Math.cos(cyc * TAU)) * 0.12 * a * w };
  m.rot.push(['Head', lean * 0.8, 0, 0]); // eyes on the road
  m.cyc = cyc; m.verb = w > 0.05 ? 'run' : null; return m;
}

// position along a polyline path with rounded corners. pts = [[x, z], ...] (scene units), t = local time.
// o: { speed (scene units/s; default ROBLOX_SPEED.walk, or .run with o.run), t0 (start time), round (corner radius, scene
//      units), accel (s to reach speed, 0.15: a Roblox humanoid is at speed almost at once) }
// returns { x, z, ry (heading for S()), dist (ground covered, for the stride lock), s (path parameter), moving (0..1),
//           done, u (0..1 along the path), len, T (arrival time), v (the cruise speed: pass it to walkCycle / sprint) }
const _pathCache = new WeakMap();
function pathInfo(pts) {
  let I = _pathCache.get(pts); if (I) return I;
  const L = [0]; for (let i = 1; i < pts.length; i++) L.push(L[i - 1] + Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]));
  I = { L, len: L[L.length - 1] }; _pathCache.set(pts, I); return I;
}
function pathAt(pts, I, s) {
  s = clamp(s, 0, I.len); let i = 1; while (i < pts.length - 1 && I.L[i] < s) i++;
  const a = pts[i - 1], b = pts[i], u = (s - I.L[i - 1]) / Math.max(1e-9, I.L[i] - I.L[i - 1]);
  return [lerp(a[0], b[0], u), lerp(a[1], b[1], u)];
}
export function pathWalk(pts, t, o = {}) {
  const I = pathInfo(pts), v = o.speed ?? (o.run ? ROBLOX_SPEED.run : ROBLOX_SPEED.walk), t0 = o.t0 || 0, acc = o.accel ?? 0.15, r = o.round ?? 0.8;
  // distance: accelerate over `acc` s, cruise, decelerate over `acc` s into the end point (C1-smooth speed profile)
  const T = I.len / v + acc, x = t - t0; // total time incl. the ramps (each ramp costs acc/2 of cruise time)
  let s;
  if (x <= 0) s = 0;
  else if (x < acc) s = v * x * x / (2 * acc);
  else if (x < T - acc) s = v * (x - acc / 2);
  else if (x < T) { const y = T - x; s = I.len - v * y * y / (2 * acc); }
  else s = I.len;
  const moving = x <= 0 || x >= T ? 0 : x < acc ? x / acc : x > T - acc ? (T - x) / acc : 1;
  // smoothing: average the path over a window of +-r (corners become arcs); heading from the window ends.
  // dist = arc length of the SMOOTHED curve (it cuts corners), so the stride lock holds through the turns too
  const sm = q => { const rr = Math.min(r, q, I.len - q), N = 6; let px = 0, pz = 0; for (let k = 0; k <= N; k++) { const p = pathAt(pts, I, q - rr + 2 * rr * k / N); px += p[0]; pz += p[1]; } return [px / (N + 1), pz / (N + 1)]; };
  const [px, pz] = sm(s);
  let arc = 0; { const n = Math.ceil(s / 0.1); let a = sm(0); for (let k = 1; k <= n; k++) { const b = k === n ? [px, pz] : sm(s * k / n); arc += Math.hypot(b[0] - a[0], b[1] - a[1]); a = b; } }
  const h = Math.max(0.15, r), p0 = pathAt(pts, I, s - h), p1 = pathAt(pts, I, s + h);
  let dx = p1[0] - p0[0], dz = p1[1] - p0[1];
  if (Math.hypot(dx, dz) < 1e-6) { const q0 = pts[pts.length - 2], q1 = pts[pts.length - 1]; dx = q1[0] - q0[0]; dz = q1[1] - q0[1]; }
  return { x: px, z: pz, ry: Math.atan2(dx, dz) + PI, dist: arc, s, moving, done: x >= T, u: s / I.len, len: I.len, T: T + t0, v };
}

// a body turn as ONE rigid piece (ref v3 131.4 s: 180 degrees in 0.40 s, linear; the head stays with the torso).
// A small step in place while turning (skip it with o.step = 0, e.g. when the walk clip already steps). o: { t0, dur (0.4),
// angle (PI), style ('linear'), step (1) }
export function turn(t, o = {}) {
  const m = empty(), t0 = o.t0 || 0, d = o.dur ?? 0.4, x = (t - t0) / d;
  if (x <= 0) return m;
  m.yaw = (o.angle ?? PI) * tw(t, t0, d, o.style || 'linear');
  const st = Math.sin(PI * clamp(x)) * (o.step ?? 1); // a step in place
  if (st) m.rot.push(['LegL', 0.3 * st, 0, 0], ['LegR', -0.2 * st, 0, 0]);
  return m;
}

// ---------------------------------------------------------------------------------------------------------------
// big actions (each takes local time t and a start time o.t0)
// ---------------------------------------------------------------------------------------------------------------
// knee-less squat: both legs swing forward by th, the hips drop so the soles stay on the ground and the body moves back
// over them; the upper body bends forward by phi to keep the balance
function squat(m, th, phi = th * 1.15) {
  m.aim.push(['LegL', th, 0, -0.04], ['LegR', th, 0, 0.04]);
  m.hip += phi;
  m.body = m.body || {}; m.body.y = (m.body.y || 0) - RIG.legLen * (1 - Math.cos(th)); m.body.z = (m.body.z || 0) + RIG.legLen * Math.sin(th) * 0.8;
}

// jump (the R6 jump: arms straight up, legs straight, no squash): an optional 2-frame dip (o.crouch s, 0.06), a parabolic
// arc of o.dur (0.6 s) to height o.h (scene units) and o.fwd forward, the arms whip up over the first 0.1 s, then a 2-frame
// landing dip (o.squash, 0.35) that comes straight back up. o: { t0 (take-off), h, fwd, dur, crouch, squash, leap }
export function jump(t, o = {}) {
  const m = empty(), t0 = o.t0 || 0, d = o.dur ?? 0.6, h = o.h ?? 0.9, cr = o.crouch ?? 0.06, x = t - t0;
  if (x < -cr) return m;
  if (x < 0) { // anticipation: sink, arms swing back
    const u = tw(x, -cr, cr, 'linear');
    squat(m, 0.35 * u); m.aim.push(['ArmL', -0.5 * u, 0, -0.1 * u], ['ArmR', -0.5 * u, 0, 0.1 * u]);
    return m;
  }
  if (x < d) { // airborne
    const u = x / d, up = Math.sin(PI * u);
    m.lift = 4 * h * u * (1 - u); m.fwd = (o.fwd || 0) * u;
    // leap (a jump that travels, v1 36.3 s): legs split front / back, arms thrown forward-up, body pitched into it.
    // In place: arms straight up, legs tucked at the apex.
    const lp = o.leap ?? clamp(Math.abs(o.fwd || 0) / 1.0), k = tw(x, 0, 0.1, 'quadOut'); // arms whip up in 3 frames, then held
    const armX = lerp(2.95, 1.75, lp), armZ = lerp(0.3, 0.45, lp);
    m.aim.push(['ArmL', lerp(-0.5, armX, k), 0, -armZ], ['ArmR', lerp(-0.5, armX - 0.35 * lp, k), 0, armZ]);
    // R6: legs straight (in place); a leap splits them front / back and pitches the body into it (v1 36.3 s)
    const split = lp * tw(x, 0, 0.12, 'quadOut') * (1 - tw(x, d - 0.12, 0.12, 'quadIn'));
    m.aim.push(['LegL', 0.9 * split, 0, -0.04], ['LegR', -0.55 * split, 0, 0.04]);
    m.rot.push(['Head', 0.1 * up * (1 - lp) + 0.15 * lp, 0, 0]);
    m.body = { rx: -0.3 * split, pivot: [0, RIG.torsoY, 0] };
    m.verb = 'jump'; return m;
  }
  m.fwd = o.fwd || 0; // landing: a 2-frame dip, straight back up over 0.12 s (no spring), the arms drop over 0.15 s
  const y = x - d, k = y < 0.067 ? y / 0.067 : 1 - tw(y, 0.067, 0.12, 'quadOut');
  squat(m, 0.5 * k * (o.squash ?? 0.7));
  const arms = 1 - tw(y, 0, 0.15, 'quadOut');
  if (arms > 0) { const lp = o.leap ?? clamp(Math.abs(o.fwd || 0) / 1.0); m.aim.push(['ArmL', lerp(2.95, 1.75, lp), 0, -lerp(0.3, 0.45, lp), arms], ['ArmR', lerp(2.95, 1.75, lp) - 0.35 * lp, 0, lerp(0.3, 0.45, lp), arms]); }
  return m;
}

// fall / tumble: a rigid-body arc from a height (o.y0, scene units, above the landing ground) with o.spin extra flips,
// landing flat on the back (o.land 'back') or the front ('front'), a small bounce, limbs flailing in the air.
// o: { t0, y0, fwd (horizontal travel), v0 (upward kick, 1.2 u/s), g (gravity, 13 u/s^2: snappier than 9.8), spin (0),
//      sc (0.38), teeter (s of arm-windmill before t0, 0.35) }
// The move puts the whole fall in lift / fwd; S() must place the character ON THE LEDGE (root y = the ledge height and
// o.y0 = that height above the landing ground).
export function fall(t, o = {}) {
  const m = empty(), t0 = o.t0 || 0, x = t - t0, sc = o.sc || 0.38, y0 = o.y0 ?? 3, v0 = o.v0 ?? 1.2, G = o.g ?? 13;
  const teeter = o.teeter ?? 0.35, back = (o.land || 'back') === 'back';
  if (x < -teeter) return m;
  if (x < 0) { // teetering on the edge: arms windmill, body sways over the drop
    const u = seg(x, -teeter, 0), wm = t * 14;
    m.aim.push(['ArmL', 1.6 + 1.4 * Math.sin(wm), 0, -0.6, ease(clamp(u * 3))], ['ArmR', 1.6 + 1.4 * Math.sin(wm + PI), 0, 0.6, ease(clamp(u * 3))]);
    m.body = { rx: (back ? 0.12 : -0.12) * Math.sin(u * PI * 2.5), pivot: [0, 0, 0] }; m.face = 'shock'; m.verb = 'fall'; return m;
  }
  // the COM falls from (torso centre) to lying height (0.5 stud); rotation about the COM at constant speed
  const c0 = RIG.torsoY * sc, c1 = 0.5 * sc, drop = y0 + c0 - c1; // COM height above its landing height
  const T = (v0 + Math.sqrt(v0 * v0 + 2 * G * drop)) / G; // time to land
  const flips = Math.round(o.spin || 0), endRx = (back ? 1 : -1) * (PI / 2 + TAU * flips);
  const u = clamp(x / T), fl = Math.min(x, T);
  const comY = v0 * fl - G * fl * fl / 2; // COM height change from start
  const fwd = (o.fwd ?? 1.5) * u;
  const tumble = x < T, r = tumble ? endRx * (flips ? 1 - Math.pow(1 - u, 1.6) : Math.pow(u, 0.85)) : endRx; // flips spin fast off the edge, end flat
  m.body = { rx: r, pivot: [0, RIG.torsoY, 0] };
  m.lift = comY; m.fwd = fwd;
  if (tumble) { // flail: arms up and circling, legs scissoring
    const f = t * 13;
    m.aim.push(['ArmL', 2.6 + 0.5 * Math.sin(f), 0, -0.5 - 0.3 * Math.cos(f)], ['ArmR', 2.6 + 0.5 * Math.sin(f + 2), 0, 0.5 + 0.3 * Math.cos(f + 2)]);
    m.aim.push(['LegL', 0.5 * Math.sin(f * 0.8), 0, -0.15], ['LegR', -0.5 * Math.sin(f * 0.8), 0, 0.15]);
    m.rot.push(['Head', back ? 0.3 : -0.2, 0, 0]); m.face = o.airFace || 'scared'; m.verb = 'fall'; return m;
  }
  // landed: lying flat, one bounce (0.25 s), the limbs slap down and splay
  const y = x - T, bnc = Math.max(0, Math.sin(PI * y / 0.2)) * (y < 0.2 ? 1 : 0) * 0.35 * sc * (o.bounce ?? 0);
  m.lift = comY + bnc;
  const k = tw(y, 0, 0.12, 'quadOut'); // limbs slap down in 4 frames, then lie dead still
  m.aim.push(['ArmL', back ? 0.3 : -0.2, 0, -1.1 * k, 1], ['ArmR', back ? 0.3 : -0.2, 0, 1.2 * k, 1]);
  m.aim.push(['LegL', 0.1, 0, -0.25 * k, 1], ['LegR', -0.05, 0, 0.3 * k, 1]);
  m.rot.push(['Head', 0, 0.35 * k, 0]); m.face = y < 0.5 ? 'shock' : (o.endFace || 'closed');
  m.landed = y; m.verb = 'fall'; return m;
}

// stumble: walking, a trip at o.t0 (the body pitches forward over the planted foot, arms fly out, the back leg kicks up),
// a big catch step, then back to walking. o: { t0, speed (scene units/s), sc, ph, clips }. Returns the walk included;
// m.fwd is the ground covered from t = 0.
export function stumble(t, o = {}) {
  const t0 = o.t0 || 0, v = o.speed ?? 1.6, x = t - t0, D = 0.85;
  // ground covered: the body lurches ahead during the trip (+0.25 u) and then walks on
  const lurch = 0.28 * ease(seg(x, 0, 0.35));
  const slow = x > 0 ? -0.35 * v * (Math.min(x, D) - D * ease(clamp(x / D)) * 0.5) : 0;
  const dist = v * t + lurch + slow;
  const k = x < 0 ? 0 : x < 0.12 ? ease(x / 0.12) : x < 0.45 ? 1 : 1 - ease(seg(x, 0.45, D)); // trip envelope
  const m = walkCycle({ dist, v, sc: o.sc, ph: o.ph, clips: o.clips, t, w: 1 - 0.85 * k });
  m.fwd = dist;
  if (k > 0) {
    const c = seg(x, 0.12, 0.45); // the catch step comes through
    m.body = { rx: -0.8 * k + 0.4 * k * ease(c), pivot: [0, 0, -0.4], y: -0.4 * k * Math.sin(PI * c) };
    m.aim.push(['ArmL', 2.3, 0, -0.85, k * 1.2], ['ArmR', 1.7, 0, 1.0, k * 1.2]);
    m.aim.push(['LegL', -0.85 + 1.5 * ease(c), 0, 0, k], ['LegR', -0.1, 0, 0.05, k]);
    m.rot.push(['Head', 0.45 * k, 0, 0]);
    m.face = x < 0.7 ? (o.face || 'shock') : null;
  }
  return m;
}

// crawl on hands and knees (o.belly: 0) or flat on the belly, pulling with the arms (o.belly: 1).
// o: { dist (scene units covered, for the gait), sc, ph, w (0..1 blend in: goes down to the ground) }
export function crawl(t, o = {}) {
  const m = empty(), sc = o.sc || 0.38, w = o.w ?? 1;
  if (!o.belly) {
    const step = 2 * 2 * RIG.armReach * Math.sin(0.32) * sc; // ground covered per gait cycle
    const ph = ((o.dist || 0) / step + (o.ph || 0)) * TAU, s = Math.sin(ph);
    // arms straight down to the ground (+PI/2 in the torso frame), legs angled back like knees on the ground
    const a = 0.32 * s, lift = x => 0.12 * Math.max(0, Math.cos(x)); // the swinging limb lifts (spreads out a little)
    m.aim.push(['ArmL', PI / 2 + 0.12 + a, 0, -0.08 - lift(ph)], ['ArmR', PI / 2 + 0.12 - a, 0, 0.08 + lift(ph + PI)]);
    m.aim.push(['LegL', PI / 2 - 0.55 - a, 0, -0.05], ['LegR', PI / 2 - 0.55 + a, 0, 0.05]);
    m.rot.push(['Head', 1.05, 0.08 * s, 0]); // look ahead along the ground
    // torso horizontal; centre height = average of what the hands (1.5 cos 0.12) and knees (2 cos 0.55) hold up
    const hy = (RIG.armReach * Math.cos(0.12) + RIG.legLen * Math.cos(0.55)) / 2 + 0.35;
    m.body = { rx: -PI / 2 + 0.05, pivot: [0, RIG.torsoY, 0], y: hy - RIG.torsoY + 0.08 * Math.abs(Math.sin(ph)), ry: 0.06 * s, rz: 0.05 * s };
  } else {
    // army crawl: flat on the belly; the arms reach ahead and sweep out to the side in the ground plane (z in the
    // lying torso's frame), one after the other, the chest rolls toward the pulling arm, the legs scissor a little
    const step = 1.3 * sc, ph = ((o.dist || 0) / step + (o.ph || 0)) * TAU, s = Math.sin(ph), c = Math.cos(ph);
    const out = x => 0.2 + 1.25 * (0.5 + 0.5 * Math.sin(x));
    m.aim.push(['ArmL', PI - 0.12, 0, -out(ph)], ['ArmR', PI - 0.12, 0, out(ph + PI)]);
    m.aim.push(['LegL', -0.08, 0, -0.12 - 0.22 * Math.max(0, c)], ['LegR', -0.08, 0, 0.12 + 0.22 * Math.max(0, -c)]);
    m.rot.push(['Head', 1.1, 0.1 * s, 0]);
    m.body = { rx: -PI / 2 + 0.1, pivot: [0, RIG.torsoY, 0], y: 0.62 - RIG.torsoY, ry: 0.08 * s, rz: 0.1 * s };
  }
  if (w < 1) { const b = m.body; for (const k of ['rx', 'y', 'ry', 'rz']) b[k] *= w; m.aim = m.aim.map(a => [a[0], a[1], a[2], a[3], w]); m.rot = m.rot.map(r => [r[0], r[1] * w, r[2] * w, r[3] * w]); }
  return m;
}

// kneel (both knees, the shins out of sight behind) and / or bow (upper body forward at the hips): a 0.3 s tween, then held.
// o: { t0, dur (0.3), kneel (1), bow (0..1), bowT (when the bow starts; default t0 + 0.35 dur), deep (0..1: low bow,
//      hands to the ground), t1 (stand up again) }
export function kneel(t, o = {}) {
  const m = empty(), t0 = o.t0 || 0, d = o.dur ?? 0.3;
  let u = tw(t, t0, d, 'quadOut'); if (o.t1 !== undefined) u *= 1 - tw(t, o.t1, d, 'quadOut');
  if (u <= 0) return m;
  const kn = (o.kneel ?? 1) * u, th = 1.15 * kn; // legs fold back
  if (kn > 0) {
    m.aim.push(['LegL', -th, 0, -0.05 * kn], ['LegR', -th, 0, 0.05 * kn]);
    m.body = { y: -RIG.legLen * (1 - Math.cos(th)) - 0.25 * kn, z: -0.1 * kn };
  }
  // bow: lags the kneel a little (down, then the head goes)
  const bt = o.bowT ?? t0 + d * 0.35, bw = (o.bow || 0) * tw(t, bt, d * 0.9, 'quadOut') * (o.t1 !== undefined ? 1 - tw(t, o.t1 - 0.1, d * 0.7, 'quadOut') : 1), dp = (o.deep || 0);
  const phi = bw * (0.5 + 0.5 * dp);
  m.hip = phi;
  if (bw > 0) {
    m.rot.push(['Head', -0.35 * bw, 0, 0]);
    // arms: hang (shallow bow: hands together in front) or reach to the ground ahead (deep bow)
    m.aim.push(['ArmL', phi * (0.5 + 0.7 * dp) + 0.25 * (1 - dp), 0, 0.2 * (1 - dp) - 0.1 * dp, bw], ['ArmR', phi * (0.5 + 0.7 * dp) + 0.25 * (1 - dp), 0, -0.2 * (1 - dp) + 0.1 * dp, bw]);
  } else m.aim.push(['ArmL', 0.08, 0, -0.06, kn], ['ArmR', 0.08, 0, 0.06, kn]);
  m.verb = 'kneel'; return m;
}

// slump down to sit on the ground, lifeless (a death without gore): the legs give, the body drops onto its seat,
// legs out in front, the torso flops back against nothing / sideways (o.side), the head drops, arms fall limp.
// o: { t0, dur (0.55), side (0 = sits, 0.6 = keels over sideways), back (0..1: lean back against a wall), lean (0.22),
//      headDrop (0.35), endFace ('closed') }. v3 sits its dying walkers upright with the head bowed: the defaults.
export function slump(t, o = {}) {
  const m = empty(), t0 = o.t0 || 0, d = o.dur ?? 0.55, x = t - t0;
  if (x <= 0) return m;
  const u = ease(clamp(x / d)), side = o.side || 0, back = o.back || 0;
  // legs swing out forward as the hips go down; seat at 0.5 stud (the legs' thickness)
  const th = (PI / 2 - 0.05) * u;
  m.aim.push(['LegL', th, 0, -0.12 * u], ['LegR', th * 0.96, 0, 0.16 * u]);
  const drop = (RIG.hipY - 0.5) * Math.pow(u, 1.4);
  // the upper body flops over as the seat lands (a tween, then dead still)
  const fl = tw(x, d * 0.6, 0.3, 'quadOut');
  const lean = back ? -0.35 * back : (o.lean ?? 0.22); // a slight forward slump (face still readable), or back against a wall
  m.hip = lean * fl;
  m.body = { y: -drop, z: 0.35 * u, rz: side * 0.55 * fl, pivot: [0, 0.5, 0] };
  m.rot.push(['Head', -(o.headDrop ?? 0.35) * fl, 0.1 * fl, side * 0.35 * fl]);
  // arms (B9): both drop to hanging in the torso frame over 0.3 s as the body tips; a hand that holds a prop (o.hold 'R' |
  // 'L') rests on the lap instead
  const limp = tw(x, 0, 0.3, 'quadOut'), lap = s0 => (o.hold === s0 ? 0.55 + 0.5 * u : 0);
  m.aim.push(['ArmL', lap('L'), 0, -0.04 - 0.1 * side, limp], ['ArmR', lap('R'), 0, 0.04, limp]);
  m.face = x < d * 0.6 ? 'shock' : (o.endFace || 'closed');
  m.verb = 'fall'; return m;
}

// frightened recoil: a 1-frame face snap and flinch at t0, a hop back (o.back scene units) with the arms flung up in
// front of the face, the body leaning away, then a cower with a tremble. o: { t0, back (0.7), h (0.18), face ('scared') }
export function recoil(t, o = {}) {
  const m = empty(), t0 = o.t0 || 0, x = t - t0;
  if (x < -0.06) return m;
  const hop = 0.32, back = o.back ?? 0.7, h = o.h ?? 0.18;
  if (x < 0) { m.hip = 0.12 * seg(x, -0.06, 0); return m; } // a 2-frame anticipation: the body dips toward the threat
  const u = clamp(x / hop), k = tw(x, 0, 0.1, 'quadOut'); // arms snap up in 3 frames, held
  m.fwd = -back * easeOut(u); m.lift = 4 * h * u * (1 - u);
  m.aim.push(['ArmL', 2.0, 0, 0.45, k], ['ArmR', 2.1, 0, -0.45, k]);
  // leaning back while airborne, then the cower: knees "bent" (squat), head down between the arms
  const air = Math.sin(PI * u), cower = ease(seg(x, hop, hop + 0.25));
  m.body = { rx: 0.28 * air, pivot: [0, 0, 0] };
  m.aim.push(['LegL', 0.45 * air, 0, -0.05], ['LegR', -0.2 * air, 0, 0.08]);
  if (cower > 0) { squat(m, 0.35 * cower, 0.4 * cower); m.rot.push(['Head', -0.25 * cower, 0, 0]); }
  m.yaw = 0.25 * easeOut(u) * (o.turn ?? 1);
  m.face = o.face || 'scared'; return m;
}

// point and shout: the arm snaps out along dir (character-local [right, up, forward]) in about 0.15 s with overshoot, the
// body leans in, the other fist pulls back; while shouting (t0 .. t0 + dur) the mouth flaps at o.hz (4.5) and the arm
// jabs on each flap. o: { t0, dur (1.2), dir ([0, 0.2, 1]), hz, arm ('R'), faceOpen ('shock'), faceShut ('worried') }
export function pointShout(t, o = {}, H = null) {
  const m = empty(), t0 = o.t0 || 0, x = t - t0, dur = o.dur ?? 1.2;
  if (x < -0.08) return m;
  const R = (o.arm || 'R') === 'R', [dr, du, df] = o.dir || [0, 0.2, 1], n = Math.hypot(dr, du, df) || 1;
  // arm rotation that takes the hanging arm (0, -1, 0) to the direction (local x = right, y = up, -z = forward)
  const dx = dr / n, dy = du / n, dz = -df / n;
  // pitch (x) swings the arm forward / up; yaw out to the side via z (raise sideways), then a little y twist
  const pitch = Math.atan2(-dz, -dy), side = Math.asin(clamp(dx, -1, 1)); // forward component -dz
  const k = tw(x, 0, o.d ?? 0.15, 'quadOut'); // the arm lands in ~5 frames and holds (no wind-up, no jab)
  m.aim.push([R ? 'ArmR' : 'ArmL', pitch, 0, side * (R ? 1 : -1) * (R ? 1 : 1), k]);
  m.hip = 0.1 * k; m.rot.push(['Torso', 0, 0.25 * Math.atan2(dr, df) * k, 0], ['Head', 0.2 * dy * k, clamp(0.3 * Math.atan2(dr, df), -0.4, 0.4) * k, 0]);
  if (x >= 0 && x < dur) { const open = ((x * (o.hz ?? 4.5)) % 1) < 0.55; m.mouth = open; m.face = open ? (o.faceOpen || 'shock') : (o.faceShut || 'worried'); }
  else if (x >= dur) m.face = o.faceShut || 'worried';
  m.verb = 'gesture'; return m;
}

// cheer: fists pumping overhead (ref v2 131 s: a 0.5 s period, hz 2.0; both arms or alternating), a hop on each pump, head up.
// o: { t0, ph (per-person phase 0..1), hz (2.0), jump (0..1 hop height scale), alt (alternate arms), sc }
export function cheer(t, o = {}) {
  const m = empty(), t0 = o.t0 || 0, x = t - t0; if (x < 0) return m;
  const hz = (o.hz ?? 2.0) * (0.95 + 0.1 * (o.ph || 0)), ph = (x * hz + (o.ph || 0)) * TAU, rise = tw(x, 0, 0.15, 'quadOut');
  const pump = v => 0.5 + 0.5 * Math.sin(v); // 0 = elbows-down-ish, 1 = punched up
  const pL = pump(ph), pR = pump(o.alt ? ph + PI : ph + 0.25);
  m.aim.push(['ArmL', 0.25 + 0.45 * (1 - pL), 0, -(2.2 + 0.75 * pL), rise], ['ArmR', 0.25 + 0.45 * (1 - pR), 0, 2.2 + 0.75 * pR, rise]);
  const hop = Math.max(0, Math.sin(ph)) * (o.jump ?? 1) * 0.22 * rise;
  m.lift = hop; m.rot.push(['Head', 0.3 * rise, 0, 0]);
  m.aim.push(['LegL', -0.15 * hop / 0.22, 0, -0.06], ['LegR', 0.2 * hop / 0.22, 0, 0.06]);
  m.body = { rx: 0.06 * rise, pivot: [0, 0, 0] };
  m.face = o.face || 'happy'; m.mouth = Math.sin(ph) > 0.2; m.verb = 'gesture'; return m;
}

// look around: snappy head turns (1 frame, as in v4) to hashed targets (at most 0.45 rad, the head stays with the torso),
// held 0.35-0.8 s each; the chest follows the same frame by a fraction. Layer it over an idle or a walk. o: { t0, seed, amp (1), body (0.25), base (a move) }
export function lookAround(t, o = {}) {
  const m = o.base ? layer(o.base) : empty(), t0 = o.t0 || 0, seed = o.seed || 1, amp = o.amp ?? 1;
  // the hold times: deterministic sequence from the seed
  let x = Math.max(0, t - t0), n = 0, at = 0;
  while (n < 200) { const hold = 0.35 + 0.45 * hash(n, seed); if (at + hold > x) break; at += hold; n++; }
  const tg = j => { if (j < 0) return [0, 0]; const s = hash(j + 0.5, seed) > 0.5 ? 1 : -1; return [s * (0.3 + 0.3 * hash(j, seed + 3)) * (j % 2 ? 1 : 0.85), (hash(j, seed + 7) - 0.4) * 0.3]; };
  const [y, p] = t < t0 ? [0, 0] : tg(n);
  const bf = o.body ?? 0.25, by = y * bf;
  m.rot.push(['Head', p * amp, (y - by) * amp, 0], ['Torso', 0, by * amp, 0]);
  m.face = o.face || null; return m;
}
