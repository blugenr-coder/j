// camera.js: camera grammar v2, measured from the 4 reference videos (docs/REFERENCE_V2.md §2).
// Pure functions: no THREE import, no globals, no state. Vectors are plain [x, y, z] arrays (or anything with x/y/z).
// The one entry point is shotCam(spec, lt, dur, ctx) -> { pos, target, up, fov, roll }.
// applyCam(camera, c) puts that on a THREE.PerspectiveCamera.
//
// FIX_PLAN.md package A (after the golden_ticket review, docs/CAMERA_DIAG.md): lens 70 (FOV), pure dolly (zm 0), the creep
// push 0.08 by default, `arc` as the only roll, `head` (L framed at HEAD_Y from the top), `insert`, follow lag 0.15 + lead,
// overheads <= 10 deg/s, lintShots on subject growth. The measured numbers below are the frame metrics of the refs; the
// defaults no longer chase them with a lens zoom (that was the "numbers match, feel wrong" trap).
// Measured numbers (cv2 LK + RANSAC similarity, per frame, same method as work_diag/scripts/measure.py):
//   default shot      linear push-in, median +13% (refs +11.5..+17.5%), 11 %/s; already moving on frame 1, still moving at the cut
//   pull-out          12-16% of shots, -4..-27%; big pulls -40..-75% on "huge" / "alone"
//   pan >= 8% width   20-25% of shots; roll 2-8 deg in 25-30% of shots, sign alternating
//   linear            >= 85% of moves. Only three non-linear curves exist, fitted below from the real per-frame scale/tilt:
//     FLY   v1 27.1 s summit fly-through (+266% log-scale in 1.0 s)
//     SNAP  v4 2.1 s giant height reveal (tilt-up 825 px in 0.97 s: 0.5 s creep, snap, slow-down)
//     OUT   v3 155.0 s crane-up pull -73% in 0.87 s (90% of it done by 0.5 of the shot, then a drift)
//   shake             none in normal or dialogue shots; peril only (v1 91.9 s): ~7.5 Hz, high-passed per-frame jitter 7 px RMS
//                     vertical / 3.5 px horizontal on a 270 x 390 frame
//   follow            v3 truck along legs ~270 px/s (55% of the width per second), v4 paper track 330 px/s + accelerating push,
//                     v2 follow-pan of a crawling monster ~100% of the width in 1 s
//   OTS               v4 porch OTS: +7% over 1.83 s, perfectly linear, shoulder in the frame edge (< 15% of the width)

const D2R = Math.PI / 180;
const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
const lerp = (a, b, u) => a + (b - a) * u;
const V = p => (Array.isArray(p) ? [p[0], p[1], p[2]] : [p.x, p.y, p.z]);
const add = (a, b) => [a[0] + b[0], a[1] + b[1], a[2] + b[2]];
const sub = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
const mul = (a, s) => [a[0] * s, a[1] * s, a[2] * s];
const vlerp = (a, b, u) => [lerp(a[0], b[0], u), lerp(a[1], b[1], u), lerp(a[2], b[2], u)];
const len = a => Math.hypot(a[0], a[1], a[2]);
const norm = a => { const l = len(a) || 1; return [a[0] / l, a[1] / l, a[2] / l]; };
const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
function hash(a, b = 0) { const x = Math.sin(a * 127.1 + b * 311.7) * 43758.5453; return x - Math.floor(x); }
// spherical offset: azimuth a (deg, 0 = +Z, 90 = +X, the scene.js convention), elevation e (deg), distance r
const sph = (a, e, r) => [Math.sin(a * D2R) * Math.cos(e * D2R) * r, Math.sin(e * D2R) * r, Math.cos(a * D2R) * Math.cos(e * D2R) * r];

// ---------------------------------------------------------------------------------------------------------------------
// Easing. 'lin' is the default (>= 85% of reference moves). The tables are the measured normalised curves (11 samples,
// u = 0, 0.1 .. 1), interpolated with a monotone cubic so the speed has no kinks.
// ---------------------------------------------------------------------------------------------------------------------
export const CURVES = {
  fly: [0, 0.125, 0.202, 0.273, 0.338, 0.403, 0.529, 0.747, 0.879, 0.958, 1],   // v1 27.1 s, log-scale
  snap: [0, 0.008, 0.013, 0.019, 0.031, 0.038, 0.164, 0.407, 0.615, 0.814, 1],  // v4 2.1 s, tilt (px)
  out: [0, 0.24, 0.478, 0.652, 0.803, 0.898, 0.939, 0.962, 0.969, 0.985, 1],    // v3 155.0 s, log-scale
};
const _mono = {};
function monoTable(name) { // Fritsch-Carlson tangents, cached
  if (_mono[name]) return _mono[name];
  const y = CURVES[name], n = y.length - 1, h = 1 / n, d = [], m = [];
  for (let k = 0; k < n; k++) d.push((y[k + 1] - y[k]) / h);
  m[0] = d[0]; m[n] = d[n - 1];
  for (let k = 1; k < n; k++) m[k] = d[k - 1] * d[k] <= 0 ? 0 : (d[k - 1] + d[k]) / 2;
  for (let k = 0; k < n; k++) { if (d[k] === 0) { m[k] = m[k + 1] = 0; continue; } const a = m[k] / d[k], b = m[k + 1] / d[k], s = a * a + b * b; if (s > 9) { const t = 3 / Math.sqrt(s); m[k] = t * a * d[k]; m[k + 1] = t * b * d[k]; } }
  return (_mono[name] = { y, m, n, h });
}
export function ease(name, u) {
  u = clamp(u);
  if (!name || name === 'lin') return u;
  if (name === 'io') return u * u * (3 - 2 * u); // generic smoothstep, for a fly-through you author yourself
  if (name === 'in') return u * u;
  const T = monoTable(name); if (!T) return u;
  const k = Math.min(T.n - 1, Math.floor(u / T.h)), s = (u - k * T.h) / T.h, s2 = s * s, s3 = s2 * s;
  return (2 * s3 - 3 * s2 + 1) * T.y[k] + (s3 - 2 * s2 + s) * T.h * T.m[k] + (-2 * s3 + 3 * s2) * T.y[k + 1] + (s3 - s2) * T.h * T.m[k + 1];
}

// ---------------------------------------------------------------------------------------------------------------------
// Peril shake (v1 only, 1-3 shots in the most physical peril beat). Deterministic in absolute time t.
// amp 1 = the measured v1 shake. Returned as a screen offset in fractions of the frame height [dx, dy].
// ---------------------------------------------------------------------------------------------------------------------
const SHK = [[6.3, 0.0, 1.0], [7.6, 1.7, 0.8], [8.9, 4.1, 0.55], [5.1, 2.6, 0.45]]; // Hz, phase, weight: a 5-9 Hz band peaking ~7.5 Hz
export function shake(t, amp = 1, seed = 0) {
  if (!amp) return [0, 0];
  let x = 0, y = 0;
  for (const [f, p, w] of SHK) { x += w * Math.sin(2 * Math.PI * f * t + p + seed * 1.3); y += w * Math.sin(2 * Math.PI * (f * 1.07) * t + p * 2.1 + seed * 0.7 + 1); }
  return [x * 0.0042 * amp, y * 0.0085 * amp]; // vertical ~2x horizontal, as measured
}

// ---------------------------------------------------------------------------------------------------------------------
// Paths for the follow-cam (functions of shot-local time). They extrapolate past both ends, so a cut lands on a camera
// that is already moving (the reference rule) and the lag filter has a past to look at.
// ---------------------------------------------------------------------------------------------------------------------
export function linPath(a, b, t0, t1) { // a -> b between local times t0..t1 (the same a, b you give walk())
  a = V(a); b = V(b); const d = Math.max(1e-3, t1 - t0);
  return t => vlerp(a, b, (t - t0) / d);
}
export function polyPath(pts, speed, t0 = 0) { // through points at constant speed (studs/s), extrapolated on the end segments
  pts = pts.map(V); const L = [0]; for (let k = 1; k < pts.length; k++) L.push(L[k - 1] + len(sub(pts[k], pts[k - 1])));
  return t => {
    const s = (t - t0) * speed; let k = 0; while (k < pts.length - 2 && s > L[k + 1]) k++;
    const seg = L[k + 1] - L[k] || 1; return vlerp(pts[k], pts[k + 1], (s - L[k]) / seg);
  };
}
// critically damped follow of path p at time t with time constant tau (s): a deterministic convolution, so any frame
// renders the same whatever order frames are rendered in. lead = true removes the steady-state lag (2*tau*v): the subject
// stays centred at constant speed and the camera only lags on starts, stops and turns.
export function lagged(p, t, tau, lead = false) {
  if (!tau) return V(p(t));
  const f = tt => { const N = 28, span = 6 * tau; let w0 = 0, acc = [0, 0, 0];
    for (let k = 0; k <= N; k++) { const s = span * k / N, w = (s / tau) * Math.exp(-s / tau) + (k === 0 ? 1e-6 : 0); acc = add(acc, mul(V(p(tt - s)), w)); w0 += w; }
    return mul(acc, 1 / w0); };
  const q = f(t); if (!lead) return q;
  const dt = 1 / 30, v = mul(sub(q, f(t - dt)), 1 / dt); return add(q, mul(v, 2 * tau));
}
const vel = (p, t, dt = 0.1) => mul(sub(V(p(t)), V(p(t - dt))), 1 / dt);

// ---------------------------------------------------------------------------------------------------------------------
// Lens and framing (FIX_PLAN.md A1, A5). Roblox films with its default FieldOfView, 70 deg vertical; the refs look like it,
// and the same authored r at 70 lands on the reference shot size (head ~9-10% of the frame height). Allowed 60-75; 50-55
// only for the key emotional MCU or an insert (<= 1 in 8 shots). The look-at point L is put at HEAD_Y of the frame height
// from the top (not the centre), so heads sit at 0.34-0.40 like v4 and never in the caption band (0.62-0.72).
// ---------------------------------------------------------------------------------------------------------------------
// HEAD_Y is 0.40, not 0.37: L is authored at the neck-to-head point (GT median), and the lint measured head centres at a
// median 0.335 with L at 0.37 vs 0.363 with L at 0.40 (refs 0.33-0.42). With L at the chest the head lands ~0.32.
export const FOV = 70, HEAD_Y = 0.40, HEAD_H = 0.49; // HEAD_H: an R6 head with hair (scene units, for the shot-size lint)
const HEAD_MV = new Set(['push', 'npush', 'pull', 'dolly', 'arc', 'follow', 'truck', 'panf', 'ots', 'static']);
const FOLLOWS = new Set(['follow', 'truck', 'panf']);

// ---------------------------------------------------------------------------------------------------------------------
// Default move for a shot with no authored move ("every shot moves", §2.1). Deterministic per shot index i.
// The reference grammar (CAMERA_DIAG §4): one idea per shot. A creep (pure dolly-in, subject +5..+10%) on ~67%, a slow
// pull (-6..-10%) on ~15%, an arc (orbit yaw 6-10 deg + roll 4-8 deg + push 5-10% on ONE linear curve) on 18%, sign
// alternating. No stand-alone roll, no pan outside an arc. A default arc that would frame a head > 13% H becomes a creep.
// ---------------------------------------------------------------------------------------------------------------------
export function defaultMove(i, seed = 0) {
  const h = k => hash(i + 0.37 * seed, k), sgn = i % 2 ? 1 : -1;
  if (h(3) < 0.18) return { mv: 'arc', push: 0.05 + 0.05 * h(2), pan: sgn * (6 + 4 * h(5)), roll: sgn * (4 + 4 * h(7)) };
  if (h(1) < 0.18) return { push: -(0.06 + 0.04 * h(2)) };
  return { push: 0.05 + 0.05 * h(2) };
}

// ---------------------------------------------------------------------------------------------------------------------
// shotCam(spec, lt, dur, ctx)
//   lt   seconds since the cut (shot- or sub-shot-local)   dur  the shot's length (s)
//   ctx  { t (absolute seconds, for shake), i (shot index, for defaults), pos(id, lt) -> [x,y,z] (current position of a
//          character, used by the follow modes when spec.path is not given), aspect (w/h, default 9/16),
//          ground(x, z) -> ground height (for the headroom aim) }
// spec (all optional except what the move needs):
//   mv     'push' (default, the creep) | 'npush' (narrative push) | 'pull' | 'dolly' (big linear push 0.3-0.7) | 'arc'
//          | 'fly' | 'reveal' | 'crane' | 'orbit' | 'follow' | 'truck' | 'panf' | 'ots' | 'scale' | 'insert' | 'whip' | 'static'
//   L, L1  look-at point (start, end)          a, e, r  azimuth / elevation (deg) / distance of the camera around L
//   P, P1  explicit camera position instead of a/e/r (P1 defaults to the push along P->L)
//   push   subject scale change over the shot (+0.08 = 8% bigger; -0.5 = pull to half). A pure dolly: distance r/(1+push).
//   pan    orbit yaw over the shot (deg)   de  elevation change (deg)   dy  camera height change (studs, crane)
//   roll   arc only: total roll (deg, centred on the mid frame) or [r0, r1]. Outside an arc it renders but lintShots errors.
//   fov    vertical lens (deg, default 70)  fov1  a lens zoom inside the shot (avoid: a push is a dolly)
//   zm     the zoom share of the push (default 0 = pure dolly)
//   head   screen y (0 top .. 1 bottom) where L is framed (default 0.37); false = aim L at the centre. Applied to push,
//          npush, pull, dolly, arc, follow, truck, panf, ots, static; never to overheads (looking down > 60 deg), scale, insert.
//          headH  opt-in: the hero's head-centre height above the ground; then the head (not L) is put at `head`.
//   box    insert only: the prop's world AABB [[x0,y0,z0],[x1,y1,z1]] (scene.js fills it from spec.prop); margin 0.08-0.12
//   ez     'lin' | 'fly' | 'snap' | 'out' | 'io' | 'in'   shake  0..1.5 (peril only)   auto  false: no default move
//   lag, lagT, lead  follow family: camera / target time constants (s) and the lead (default true)
// ---------------------------------------------------------------------------------------------------------------------
export const MV_DEFAULT = { // per-class defaults (CAMERA_DIAG §4): push = subject growth over the shot
  push: { push: 0.08 }, npush: { push: 0.13 }, pull: { push: -0.10 }, dolly: { push: 0.6 },
  arc: { push: 0.08, pan: 8, roll: 6 }, fly: { push: 3.0, ez: 'fly' }, reveal: { push: 0.7, ez: 'snap' },
  crane: { push: -0.73, ez: 'out', de: 50 }, orbit: { push: 0.12, pan: 10, e: 84 },
  follow: { push: 0.04 }, truck: { push: 0.04 }, panf: { push: 0.04 }, ots: { push: 0.07 }, scale: { push: -0.4 },
  insert: { push: 0.05, fov: 55, margin: 0.1 }, whip: { pan: 35, ez: 'in' }, static: { push: 0 },
};
const isOverhead = s => (s.e ?? 4) > 60;
// the effective spec of a sub-shot: class defaults, the seeded default move, arc signs, the overhead rotation cap.
// Shared by shotCam() and lintShots(), so the lint sees exactly what renders.
export function effSpec(spec, i, dur) {
  let mv = spec.mv || 'push', s = { ...(MV_DEFAULT[mv] || {}), ...spec };
  const authored = ['push', 'pan', 'roll', 'de', 'dy'].some(k => spec[k] !== undefined) || (spec.mv && spec.mv !== 'push');
  let dm = null;
  if (!authored && spec.auto !== false && i !== undefined) { dm = defaultMove(i, spec.seed || 0); mv = dm.mv || mv; s = { ...(MV_DEFAULT[mv] || {}), ...s, ...dm }; }
  if (mv === 'arc') {
    const sg = i !== undefined ? (i % 2 ? 1 : -1) : 1, D = MV_DEFAULT.arc;
    if (spec.pan === undefined && !dm) s.pan = sg * Math.abs(s.pan ?? D.pan);
    if (spec.roll === undefined && !dm) s.roll = Math.sign(s.pan || 1) * D.roll;
    if (dm) { // a default arc never on a close shot: estimate the head size at mid-shot, demote to a creep if > 13% H
      const r = s.r ?? (s.P && s.L ? len(sub(V(s.P), V(s.L))) : 8), d = r / Math.sqrt(1 + (s.push || 0));
      if (HEAD_H / (2 * Math.tan((s.fov ?? FOV) * D2R / 2) * d) > 0.13) { mv = 'push'; s.pan = 0; s.roll = 0; }
    }
  }
  if (mv === 'orbit' && isOverhead(s) && dur) s.pan = clamp(s.pan || 0, -10 * dur, 10 * dur); // overheads turn <= 10 deg/s
  // QA (boat, motion_qa): the measured push per shot was 0.054 (refs 0.10-0.17, the dolly reads ~0.6x on the background) and
  // 14% of the shots read as static: every creep / follow / insert push is 1.6x, every small pull 1.4x (no compounding:
  // s is rebuilt from the spec on each call)
  if (s.push > 0 && s.push < 0.25 && CREEP.has(mv)) s.push *= 1.6;
  else if (s.push < 0 && s.push > -0.2 && (mv === 'pull' || mv === 'push')) s.push *= 1.4;
  s.mv = mv; return s;
}
const CREEP = new Set(['push', 'npush', 'arc', 'ots', 'follow', 'truck', 'panf', 'insert']);
const rollAt = (roll, e) => !roll ? 0 : Array.isArray(roll) ? lerp(roll[0], roll[1], e) : lerp(-roll / 2, roll / 2, e);
// pinhole projection of p for a camera at pos looking along fwd (unit) with up upv: NDC [x, y, depth]
function ndc(p, pos, fwd, right, upv, tv, aspect) {
  const q = sub(V(p), pos), z = q[0] * fwd[0] + q[1] * fwd[1] + q[2] * fwd[2];
  const x = q[0] * right[0] + q[1] * right[1] + q[2] * right[2], y = q[0] * upv[0] + q[1] * upv[1] + q[2] * upv[2];
  return [x / (Math.max(1e-4, z) * tv * aspect), y / (Math.max(1e-4, z) * tv), z];
}
export function shotCam(spec, lt, dur, ctx = {}) {
  const s = effSpec(spec, ctx.i, dur), mv = s.mv;
  const u = clamp(lt / Math.max(1e-3, dur)), e = ease(s.ez || 'lin', u);
  // push = the subject's scale change. Default: a pure dolly (zm 0), real parallax, no lens zoom (CAMERA_DIAG §3.2).
  const Lp = Math.log(Math.max(0.05, 1 + (s.push || 0))), zm = s.zm ?? 0;
  const k = Math.exp(-(1 - zm) * Lp); // distance factor at the end of the shot
  const zoomAt = x => Math.exp(zm * Lp * x);
  let pos, target, up = [0, 1, 0], fov = s.fov1 !== undefined ? lerp(s.fov ?? FOV, s.fov1, e) : (s.fov ?? FOV), roll = 0;
  const path = s.path || (s.who && ctx.pos ? (t => ctx.pos(s.who, t)) : null);
  const off = V(s.off || [0, 1.6, 0]); // look-at height on a character
  const az = (a0) => a0 + (s.pan || 0) * e;
  const aspect = ctx.aspect ?? 9 / 16;

  if (FOLLOWS.has(mv)) {
    if (!path) throw new Error('camera: ' + mv + ' needs spec.path or spec.who + ctx.pos');
    // a root path, short lags and a lead: the camera is already at the walker's speed on frame 1 (CAMERA_DIAG §3.5:
    // 22% of our follows started slow, v4 3%), and it never bounces with the body
    const lead = s.lead ?? true, tauT = s.lagT ?? (mv === 'panf' ? 0.15 : 0.08), tauC = s.lag ?? 0.15;
    const subj = lagged(path, lt, tauT, lead);
    target = add(subj, off);
    if (mv === 'panf') { // camera on a fixed spot (with the push along the view line); the frame pans after the subject
      const P0 = V(s.P), dir = sub(target, P0), d0 = len(dir);
      pos = add(P0, mul(norm(dir), d0 * (1 - lerp(1, k, e))));
    } else {
      // heading of travel (lagged, so a turn swings the camera round late); a/e are relative to it when rel !== false
      const vv = vel(tt => lagged(path, tt, tauC), lt, 0.12); const hd = Math.hypot(vv[0], vv[2]) > 0.05 ? Math.atan2(vv[0], vv[2]) / D2R : 0;
      const a0 = (s.rel === false ? 0 : hd) + (s.a ?? (mv === 'truck' ? 90 : 160)), el = (s.e ?? (mv === 'truck' ? 2 : 8)) + (s.de || 0) * e;
      const r = (s.r ?? (mv === 'truck' ? 4.5 : 7)) * lerp(1, k, e);
      const anchor = add(lagged(path, lt, tauC, lead), off);
      pos = add(anchor, sph(az(a0), el, r));
      if (s.dy) pos[1] += s.dy * e;
    }
  } else if (mv === 'ots') {
    // over the shoulder: fg = the listener's head (foreground), L = the speaker's face. The camera sits behind and to the
    // side of fg, low enough that the shoulder is a thin edge (< 15% of the width) and never over the speaker's face.
    const F = V(s.fg), Lt = V(s.L), dd = len(sub(F, Lt)), dir = norm(sub(F, Lt)), side = norm(cross([0, 1, 0], dir)), sd = s.side ?? 1;
    const back = s.back ?? 1.3 * dd, lat = (s.lat ?? 0.85 * dd) * sd, rise = s.rise ?? 0.18 * dd;
    const P0 = add(add(add(F, mul(dir, back)), mul(side, lat)), [0, rise, 0]);
    target = add(Lt, mul(side, 0.12 * dd * sd)); // aim past the speaker on the shoulder's side: the shoulder slides to the frame edge
    pos = vlerp(target, P0, lerp(1, k, e));
    // auto lens: a MED single on the speaker (frame height ~1.3 x the head-to-head distance), clamped to the Roblox range
    if (s.fov === undefined) fov = clamp(2 * Math.atan(0.65 * dd / len(sub(target, P0))) / D2R, 50, 80);
  } else if (mv === 'scale') {
    // a huge thing over small people: the camera low behind the people, looking up so the threat fills the top 40%
    // and the people stand small at the bottom centre. kid = the people (ground point), top = the top of the threat.
    // The pitch and the fov are solved so the kid's feet sit at `feetY` of the frame height (from the top) and the top of
    // the threat at `topY`; give fov to override. az (deg) swings the camera off the kid-threat line for a 3/4 view.
    const kid = V(s.kid), top = V(s.top), h = top[1] - kid[1];
    let flat = norm([kid[0] - top[0], 0, kid[2] - top[2]]); if (s.az) { const c = Math.cos(s.az * D2R), sn = Math.sin(s.az * D2R); flat = [flat[0] * c + flat[2] * sn, 0, -flat[0] * sn + flat[2] * c]; }
    const r0 = s.r ?? Math.max(4, h * 0.45), P0 = add(kid, add(mul(flat, r0), [0, s.camY ?? 0.8, 0]));
    // framing solved once, at the start; then the camera travels back (push < 0, the "huge" pull) or in along its own view line
    const hz = (p) => Math.hypot(p[0] - P0[0], p[2] - P0[2]), aF = Math.atan2(kid[1] - P0[1], hz(kid)), aT = Math.atan2(top[1] - P0[1], hz(top));
    const fy = s.feetY ?? 0.86, ty = s.topY ?? 0.08; // frame fractions from the top
    // pinhole: screen y = tan(a - pitch) / tan(vfov/2); solve pitch and vfov so both land where asked (2 equations)
    let pitch = (aF + aT) / 2, tv = 0.5;
    for (let it = 0; it < 30; it++) { tv = (Math.tan(aT - pitch) - Math.tan(aF - pitch)) / ((1 - 2 * ty) - (1 - 2 * fy)); pitch += 0.5 * (Math.tan(aT - pitch) - tv * (1 - 2 * ty)) * Math.cos(aT - pitch) ** 2; }
    if (s.fov === undefined) fov = clamp(2 * Math.atan(tv) / D2R, 50, 80);
    const fwdH = mul(flat, -1), dirv = [fwdH[0] * Math.cos(pitch), Math.sin(pitch), fwdH[2] * Math.cos(pitch)];
    const travel = r0 * (1 - lerp(1, k, e)) / Math.max(0.2, Math.cos(pitch)); // + = in, - = back
    pos = add(P0, mul(dirv, travel)); target = add(pos, mul(dirv, 10));
  } else if (mv === 'insert') {
    // a prop insert (FIX_PLAN A11): the whole prop box inside the frame with `margin` (fraction of the frame per side) at
    // the end of the shot, then a creep in to it. Direction from a/e (default straight on, slightly high).
    if (!s.box) throw new Error('camera: insert needs spec.box (or spec.prop in scene.js)');
    const B0 = V(s.box[0]), B1 = V(s.box[1]), C = vlerp(B0, B1, 0.5), dir = sph(s.a ?? 180, s.e ?? 10, 1);
    const corners = []; for (let m = 0; m < 8; m++) corners.push([m & 1 ? B1[0] : B0[0], m & 2 ? B1[1] : B0[1], m & 4 ? B1[2] : B0[2]]);
    const fwd = mul(dir, -1), right = norm(cross(fwd, [0, 1, 0])), upv = cross(right, fwd), tv = Math.tan(fov * D2R / 2), lim = 1 - 2 * (s.margin ?? 0.1);
    const fits = d => { const P = add(C, mul(dir, d)); return corners.every(c => { const q = ndc(c, P, fwd, right, upv, tv, aspect); return q[2] > 0.05 && Math.abs(q[0]) <= lim && Math.abs(q[1]) <= lim; }); };
    let lo = 0.05, hi = 200; for (let it = 0; it < 40; it++) { const mid = (lo + hi) / 2; if (fits(mid)) hi = mid; else lo = mid; }
    const d1 = hi, d0 = d1 / Math.max(0.05, k); // k = 1/(1+push): start further out, end on the fitted distance
    pos = add(C, mul(dir, lerp(d0, d1, e))); target = C;
  } else {
    // orbit-style shots: push / npush / pull / dolly / arc / fly / reveal / crane / orbit / whip / static
    const La = V(s.L || [0, 0, 0]), Lb = s.L1 ? V(s.L1) : La;
    target = vlerp(La, Lb, e);
    if (s.P) {
      const Pa = V(s.P), Pb = s.P1 ? V(s.P1) : add(La, mul(sub(Pa, La), k));
      pos = vlerp(Pa, Pb, e);
      if (s.pan) { const dd = sub(pos, target), c = Math.cos(s.pan * e * D2R), sn = Math.sin(s.pan * e * D2R); pos = add(target, [dd[0] * c + dd[2] * sn, dd[1], -dd[0] * sn + dd[2] * c]); }
    } else {
      // crane: the elevation rises with the pull (crane-up on "alone"); reveal: the camera rises a little with the tilt
      const el = (s.e ?? 4) + (s.de || 0) * e, r = (s.r ?? 8) * lerp(1, k, e);
      pos = add(target, sph(az(s.a ?? 180), el, r));
      if (mv === 'reveal') pos = vlerp(pos, add(pos, [0, (Lb[1] - La[1]) * 0.35, 0]), e);
    }
    if (s.dy) pos[1] += s.dy * e;
  }

  fov = 2 * Math.atan(Math.tan(fov * D2R / 2) / zoomAt(e)) / D2R; // the zoom share of the push (0 by default)
  const look = [...target]; // the subject point (before the headroom aim)
  // headroom (FIX_PLAN A5): put L at `head` of the frame height from the top (default HEAD_Y). Opt-in: with spec.headH
  // (the hero's head-centre height above the ground: Daniel 1.74, adults ~2.0) and ctx.ground(x, z), the HEAD above L is
  // put there instead, whatever point of the body L is (L on the ground stays at the centre). A pure tilt (exact for a pinhole).
  {
    const f0 = norm(sub(target, pos)), hy = s.head ?? HEAD_Y;
    if (s.head !== false && HEAD_MV.has(mv) && f0[1] > -Math.sin(60 * D2R) && Math.abs(f0[1]) < 0.96) {
      let H = look;
      if (s.headH !== undefined && ctx.ground && mv !== 'ots') { const g = ctx.ground(look[0], look[2]), hL = look[1] - g;
        if (hL < 0.25) H = null; else if (hL <= 2.2) H = [look[0], g + s.headH, look[2]]; }
      if (H) {
        const right = norm(cross(f0, [0, 1, 0])), upv = cross(right, f0), q = sub(H, pos);
        const aH = Math.atan2(q[0] * upv[0] + q[1] * upv[1] + q[2] * upv[2], q[0] * f0[0] + q[1] * f0[1] + q[2] * f0[2]);
        const aD = Math.atan((0.5 - hy) * 2 * Math.tan(fov * D2R / 2)), dl = aH - aD, dist = len(sub(target, pos));
        target = add(pos, mul(add(mul(f0, Math.cos(dl)), mul(upv, Math.sin(dl))), dist));
      }
    }
  }
  // up vector: never flips near straight down (top-downs keep "up" = away from the camera's side)
  const fwd = norm(sub(target, pos));
  if (s.up) up = V(s.up);
  else if (Math.abs(fwd[1]) > 0.96) { const h2 = Math.hypot(fwd[0], fwd[2]); up = h2 > 1e-3 ? [fwd[0] / h2, 0, fwd[2] / h2] : (() => { const A = az(s.a ?? 180) * D2R; return [-Math.sin(A), 0, -Math.cos(A)]; })(); }
  roll = rollAt(s.roll, e); // an arc's roll shares e with its yaw and dolly: one rigid constant-rate move
  if (mv === 'whip') roll += 35 * e * e;

  // peril shake: a screen-space offset of the look-at point (frame translation, independent of distance)
  if (s.shake) {
    const [sx, sy] = shake(ctx.t ?? lt, s.shake, s.seed || 0), dist = len(sub(target, pos)), vh = 2 * Math.tan(fov * D2R / 2) * dist;
    const right = norm(cross(fwd, up)), upv = cross(right, fwd);
    target = add(target, add(mul(right, sx * vh), mul(upv, sy * vh)));
  }
  // the camera never goes under the ground (integration fix): a pull along an upward view line (scale) or a low crane start
  // descends; lift camera, target and look together, so the framing is kept and only the height changes
  if (ctx.ground) {
    const g = ctx.ground(pos[0], pos[2]), floor = (Number.isFinite(g) ? g : 0) + (s.floor ?? 0.15);
    if (pos[1] < floor) { const dy = floor - pos[1]; pos = [pos[0], floor, pos[2]]; target = [target[0], target[1] + dy, target[2]]; look[1] += dy; }
  }
  return { pos, target, up, fov, roll, look, mv };
}

// put a shotCam() result on a THREE.PerspectiveCamera
export function applyCam(camera, c) {
  camera.up.set(c.up[0], c.up[1], c.up[2]);
  camera.position.set(c.pos[0], c.pos[1], c.pos[2]);
  camera.lookAt(c.target[0], c.target[1], c.target[2]);
  if (c.roll) camera.rotateZ(c.roll * D2R);
  camera.fov = c.fov; camera.updateProjectionMatrix();
}

// ---------------------------------------------------------------------------------------------------------------------
// Shot-list lint: the reference grammar for a whole list of sub-shots (authoring check, no render needed).
// lintShots(items): items are specs, or { s: spec, d: duration (s), i: default-move index } (scene.js CAMSHOTS() gives
// these). Rates are the SUBJECT growth per second (the push value / duration), not a frame metric (FIX_PLAN A2).
// The framing checks that need the characters (head size, head y, occluders, through-geometry, void) are in
// window.CAMLINT (scene.js) and src/lint_cam.js.
// ---------------------------------------------------------------------------------------------------------------------
export const TARGETS = {
  staticShare: [0, 0.05],     // deliberate holds
  pullShare: [0.08, 0.25],    // slow pulls + big pulls
  creepRate: [3, 8],          // median subject growth of the creeps (pure push 0.03-0.11), %/s (v4 3.4-5.7, refs 6-12 on all pushes)
  fastPushMax: 0.20,          // share of pure pushes faster than 15 %/s (refs 12-29%, ours was 45%)
  comboMax: 0.15,             // >= 2 of {push >= 0.03, pan >= 6, roll >= 2, de >= 5}, arcs and the follow family excluded
  arcMax: 0.20,               // arcs (the only roll)
  rotShare: [0.15, 0.35],     // arcs + orbits + whips + stand-alone rolls (image rotation shots; v3/v4 20-41%)
  overheadMax: 0.08,          // e > 60
  narrowMax: 0.125,           // lenses below 60 deg (the key MCU, inserts): <= 1 in 8
  bigMoves: [4, 8], bigPulls: [2, 3], easedMax: 2, shakeShotsMax: 3,
};
export function lintShots(items) {
  const L = items.map((x, j) => (x && x.s ? x : { s: x, d: 1.2, i: j }));
  const n = L.length || 1, eff = L.map(o => ({ ...effSpec(o.s, o.i, o.d), _d: o.d || 1.2 }));
  const errors = [], warns = [];
  const tag = (o, j) => `#${j}${L[j].tag !== undefined ? ' ' + L[j].tag : o.tag ? ' ' + o.tag : ''}`;
  const rollMag = s => !s.roll ? 0 : Array.isArray(s.roll) ? Math.abs(s.roll[1] - s.roll[0]) : Math.abs(s.roll);
  const P = eff.map(s => s.push || 0);
  const pure = eff.filter(s => ['push', 'npush', 'dolly', 'static'].includes(s.mv) && (s.push || 0) >= 0.03 && Math.abs(s.pan || 0) < 3 && rollMag(s) < 2 && Math.abs(s.de || 0) < 5 && !s.fov1);
  const rate = s => 100 * (s.push || 0) / s._d;
  const creeps = pure.filter(s => s.push <= 0.11).map(rate).sort((a, b) => a - b);
  const combo = s => !(s.mv === 'arc' || FOLLOWS.has(s.mv)) && [Math.abs(s.push || 0) >= 0.03, Math.abs(s.pan || 0) >= 6, rollMag(s) >= 2, Math.abs(s.de || 0) >= 5].filter(Boolean).length >= 2;
  const arcs = eff.map((s, j) => [s, j]).filter(([s]) => s.mv === 'arc');
  const r = {
    n: L.length,
    staticShare: eff.filter(s => Math.abs(s.push || 0) < 0.03 && Math.abs(s.pan || 0) < 3 && rollMag(s) < 2 && !FOLLOWS.has(s.mv)).length / n,
    pullShare: P.filter(p => p <= -0.03).length / n,
    creepRate: creeps.length ? creeps[creeps.length >> 1] : 0,
    fastPushMax: pure.length ? pure.filter(s => rate(s) > 15).length / pure.length : 0,
    comboMax: eff.filter(combo).length / n,
    arcMax: arcs.length / n,
    rotShare: eff.filter(s => s.mv === 'arc' || s.mv === 'orbit' || s.mv === 'whip' || rollMag(s) >= 2).length / n,
    overheadMax: eff.filter(isOverhead).length / n,
    narrowMax: eff.filter(s => (s.fov ?? FOV) < 60 && s.mv !== 'ots' && s.mv !== 'scale').length / n,
    bigMoves: P.filter(p => p >= 0.3).length, bigPulls: P.filter(p => p <= -0.4).length,
    easedMax: eff.filter(s => s.ez && s.ez !== 'lin').length, shakeShotsMax: eff.filter(s => s.shake).length,
  };
  const fails = [];
  for (const [k, v] of Object.entries(r)) { const T = TARGETS[k]; if (T === undefined) continue; if (Array.isArray(T) ? (v < T[0] || v > T[1]) : (k.endsWith('Max') ? v > T : false)) fails.push(`${k} ${+v.toFixed(3)} (target ${JSON.stringify(T)})`); }
  // per-shot rules
  let lastArc = 0;
  eff.forEach((s, j) => {
    const id = tag(s, j);
    if (rollMag(s) >= 0.5 && s.mv !== 'arc' && s.mv !== 'whip') errors.push(`${id}: roll outside an arc (use mv:'arc')`);
    if (s.mv === 'arc') { const sg = Math.sign(s.pan || 0); if (sg && sg === lastArc) warns.push(`${id}: arc turns the same way as the last arc`); lastArc = sg || lastArc; }
    if (isOverhead(s) && s.mv === 'orbit' && Math.abs(s.pan || 0) / s._d > 10.01) errors.push(`${id}: overhead turns ${(Math.abs(s.pan) / s._d).toFixed(1)} deg/s (max 10)`);
    if (isOverhead(s) && s.up && !s.cant) warns.push(`${id}: canted top-down (up set) without cant:true`);
    if ((s.zm || 0) > 0 || s.fov1 !== undefined) warns.push(`${id}: lens zoom inside the shot (zm ${s.zm || 0}, fov1 ${s.fov1}); a push is a dolly`);
    if (s.fov !== undefined && s.mv !== 'insert' && (s.fov < 50 || s.fov > 80)) warns.push(`${id}: fov ${s.fov} outside 50-80`);
    if ((s.e ?? 4) < -5 && !s.low && s.mv !== 'scale') warns.push(`${id}: low angle e ${s.e} without low:true (threat / scale only)`);
    if (combo(s)) warns.push(`${id}: combined move (push ${s.push}, pan ${s.pan || 0}, roll ${rollMag(s)}, de ${s.de || 0}); one idea per shot`);
  });
  return { ...r, fails, errors, warns };
}
