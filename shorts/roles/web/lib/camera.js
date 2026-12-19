// camera.js: camera grammar v2, measured from the 4 reference videos (docs/REFERENCE_V2.md §2).
// Pure functions: no THREE import, no globals, no state. Vectors are plain [x, y, z] arrays (or anything with x/y/z).
// The one entry point is shotCam(spec, lt, dur, ctx) -> { pos, target, up, fov, roll }.
// applyCam(camera, c) puts that on a THREE.PerspectiveCamera.
//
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
// Default move for a shot with no authored move ("every shot moves", §2.1). Deterministic per shot index i.
// Distribution: push 86% (subject +13..+23%, frame +9..+16%, median +13%), slow pull 14% (frame -6..-15%), the rest still push gently;
// pan (orbit yaw 6-12 deg, ~8-20% of the width) on 23%; roll drift 2-8 deg on 28%, sign alternating.
// ---------------------------------------------------------------------------------------------------------------------
export function defaultMove(i, seed = 0) {
  const h = k => hash(i + 0.37 * seed, k);
  const pull = h(1) < 0.14;
  const push = pull ? -(0.08 + 0.14 * h(2)) : 0.13 + 0.10 * h(2); // subject scale; measures ~0.7x on the frame (see zm)
  const pan = h(3) < 0.23 ? (h(4) < 0.5 ? -1 : 1) * (6 + 6 * h(5)) : 0;
  const rmag = h(6) < 0.28 ? 2 + 6 * h(7) : 0, sgn = i % 2 ? 1 : -1;
  return { push, pan, roll: rmag ? [-rmag / 2 * sgn, rmag / 2 * sgn] : [0, 0] };
}

// ---------------------------------------------------------------------------------------------------------------------
// shotCam(spec, lt, dur, ctx)
//   lt   seconds since the cut (shot- or sub-shot-local)   dur  the shot's length (s)
//   ctx  { t (absolute seconds, for shake), i (shot index, for defaults), pos(id, lt) -> [x,y,z] (current position of a
//          character, used by the follow modes when spec.path is not given), aspect (w/h, default 9/16) }
// spec (all optional except what the move needs):
//   mv     'push' (default) | 'pull' | 'dolly' (big linear push 0.3-0.7) | 'fly' | 'reveal' | 'crane' | 'orbit'
//          | 'follow' | 'truck' | 'panf' | 'ots' | 'scale' | 'whip' | 'static'
//   L, L1  look-at point (start, end)          a, e, r  azimuth / elevation (deg) / distance of the camera around L
//   P, P1  explicit camera position instead of a/e/r (P1 defaults to the push along P->L)
//   push   subject scale change over the shot (+0.13 = 13% bigger; -0.5 = pull to half). Camera distance r/(1+push).
//   pan    orbit yaw over the shot (deg)   de  elevation change (deg)   dy  camera height change (studs, crane)
//   roll   [r0, r1] deg drift              fov, fov1 (deg, vertical)   ez  'lin' | 'fly' | 'snap' | 'out' | 'io' | 'in'
//   shake  0..1.5 (peril only)             auto  false to switch off the default move for a spec without push/pan/roll
// ---------------------------------------------------------------------------------------------------------------------
const MV_DEFAULT = { // per-class defaults (measured): push, ease, fov
  push: { push: 0.18 }, pull: { push: -0.18 }, dolly: { push: 0.6 }, fly: { push: 3.0, ez: 'fly', zm: 0 },
  reveal: { push: 0.7, ez: 'snap' }, crane: { push: -0.9, ez: 'out', de: 50 }, orbit: { push: 0.16, pan: 18, e: 84 },
  follow: { push: 0.12 }, truck: { push: 0.1 }, panf: { push: 0.08 }, ots: { push: 0.09 }, scale: { push: -0.4 }, whip: { pan: 35, ez: 'in' }, static: { push: 0 },
};
export function shotCam(spec, lt, dur, ctx = {}) {
  const mv = spec.mv || 'push', D = MV_DEFAULT[mv] || {};
  let s = { ...D, ...spec };
  const authored = ['push', 'pan', 'roll', 'de', 'dy'].some(k => spec[k] !== undefined) || (spec.mv && spec.mv !== 'push');
  if (!authored && spec.auto !== false && ctx.i !== undefined) s = { ...s, ...defaultMove(ctx.i, ctx.seed || 0) };
  const u = clamp(lt / Math.max(1e-3, dur)), e = ease(s.ez || 'lin', u);
  // push = the subject's scale change. It is split into a dolly (real parallax) and a lens zoom: zm = the zoom share of it
  // (default 0.5). On our sets a pure dolly of +13% measures only +6% on the frame, because the measured scale is dominated
  // by the background; with zm 0.5, push 0.18 measures the reference +13% and the subject grows 18%.
  const Lp = Math.log(Math.max(0.05, 1 + (s.push || 0))), zm = s.zm ?? 0.5;
  const k = Math.exp(-(1 - zm) * Lp); // distance factor at the end of the shot
  const zoomAt = x => Math.exp(zm * Lp * x);
  let pos, target, up = [0, 1, 0], fov = s.fov1 !== undefined ? lerp(s.fov ?? 46, s.fov1, e) : (s.fov ?? 46), roll = 0;
  const path = s.path || (s.who && ctx.pos ? (t => ctx.pos(s.who, t)) : null);
  const off = V(s.off || [0, 1.6, 0]); // look-at height on a character
  const az = (a0) => a0 + (s.pan || 0) * e;

  if (mv === 'follow' || mv === 'truck' || mv === 'panf') {
    if (!path) throw new Error('camera: ' + mv + ' needs spec.path or spec.who + ctx.pos');
    const tauT = s.lagT ?? (mv === 'panf' ? 0.18 : 0.08), tauC = s.lag ?? (mv === 'truck' ? 0.15 : 0.35);
    const subj = lagged(path, lt, tauT, true);
    target = add(subj, off);
    if (mv === 'panf') { // camera on a fixed spot (with the push along the view line); the frame pans after the subject
      const P0 = V(s.P), dir = sub(target, P0), d0 = len(dir);
      pos = add(P0, mul(norm(dir), d0 * (1 - lerp(1, k, e))));
    } else {
      // heading of travel (lagged, so a turn swings the camera round late); a/e are relative to it when rel !== false
      const vv = vel(tt => lagged(path, tt, tauC), lt, 0.12); const hd = Math.hypot(vv[0], vv[2]) > 0.05 ? Math.atan2(vv[0], vv[2]) / D2R : 0;
      const a0 = (s.rel === false ? 0 : hd) + (s.a ?? (mv === 'truck' ? 90 : 160)), el = (s.e ?? (mv === 'truck' ? 2 : 8)) + (s.de || 0) * e;
      const r = (s.r ?? (mv === 'truck' ? 4.5 : 7)) * lerp(1, k, e);
      const anchor = add(lagged(path, lt, tauC, true), off);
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
    // auto lens: a MED single on the speaker (frame height ~1.3 x the head-to-head distance); the listener's body drops out
    // of the bottom, leaving the head and shoulder as the thin edge occluder
    if (s.fov === undefined) fov = 2 * Math.atan(0.65 * dd / len(sub(target, P0))) / D2R;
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
    if (s.fov === undefined) fov = clamp(2 * Math.atan(tv) / D2R, 30, 95);
    const fwdH = mul(flat, -1), dirv = [fwdH[0] * Math.cos(pitch), Math.sin(pitch), fwdH[2] * Math.cos(pitch)];
    const travel = r0 * (1 - lerp(1, k, e)) / Math.max(0.2, Math.cos(pitch)); // + = in, - = back
    pos = add(P0, mul(dirv, travel)); target = add(pos, mul(dirv, 10));
  } else {
    // orbit-style shots: push / pull / dolly / fly / reveal / crane / orbit / whip / static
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

  fov = 2 * Math.atan(Math.tan(fov * D2R / 2) / zoomAt(e)) / D2R; // the zoom share of the push
  // up vector: never flips near straight down (top-downs keep "up" = away from the camera's side)
  const fwd = norm(sub(target, pos));
  if (s.up) up = V(s.up);
  else if (Math.abs(fwd[1]) > 0.96) { const h2 = Math.hypot(fwd[0], fwd[2]); up = h2 > 1e-3 ? [fwd[0] / h2, 0, fwd[2] / h2] : (() => { const A = az(s.a ?? 180) * D2R; return [-Math.sin(A), 0, -Math.cos(A)]; })(); }
  if (s.roll) roll = lerp(s.roll[0], s.roll[1], e);
  if (mv === 'whip') roll += 35 * e * e;

  // peril shake: a screen-space offset of the look-at point (frame translation, independent of distance)
  if (s.shake) {
    const [sx, sy] = shake(ctx.t ?? lt, s.shake, s.seed || 0), dist = len(sub(target, pos)), vh = 2 * Math.tan(fov * D2R / 2) * dist;
    const right = norm(cross(fwd, up)), upv = cross(right, fwd);
    target = add(target, add(mul(right, sx * vh), mul(upv, sy * vh)));
  }
  return { pos, target, up, fov, roll };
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
// Shot-list lint: the §2 targets for a whole list of specs (authoring check, no render needed).
// ---------------------------------------------------------------------------------------------------------------------
export const TARGETS = {
  pushShare: [0.65, 0.80], medianPush: 0.13, pullShare: [0.12, 0.16], staticShare: [0, 0.05], panShare: [0.20, 0.25],
  rollShare: [0.25, 0.30], bigMoves: [4, 7], bigPulls: [2, 3], easedMax: 1, shakeShotsMax: 3,
};
export function lintShots(specs) {
  const n = specs.length || 1, eff = specs.map((s, i) => ({ ...(MV_DEFAULT[s.mv || 'push'] || {}), ...(['push', 'pan', 'roll'].some(k => s[k] !== undefined) || s.mv ? {} : defaultMove(i)), ...s }));
  const P = eff.map(s => s.push || 0), pushes = P.filter(p => p >= 0.03).sort((a, b) => a - b);
  const r = {
    pushShare: pushes.length / n, medianPush: pushes[pushes.length >> 1] || 0, pullShare: P.filter(p => p <= -0.03).length / n,
    staticShare: eff.filter(s => Math.abs(s.push || 0) < 0.03 && Math.abs(s.pan || 0) < 3 && !(s.roll && Math.abs(s.roll[1] - s.roll[0]) >= 2) && !['follow', 'truck', 'panf'].includes(s.mv)).length / n,
    panShare: eff.filter(s => Math.abs(s.pan || 0) >= 6 || ['follow', 'truck', 'panf'].includes(s.mv)).length / n,
    rollShare: eff.filter(s => s.roll && Math.abs(s.roll[1] - s.roll[0]) >= 2).length / n,
    bigMoves: P.filter(p => p >= 0.3).length, bigPulls: P.filter(p => p <= -0.4).length,
    easedMax: eff.filter(s => s.ez && s.ez !== 'lin').length, shakeShotsMax: eff.filter(s => s.shake).length,
  };
  const fails = [];
  for (const [k, v] of Object.entries(r)) { const T = TARGETS[k]; if (Array.isArray(T) ? (v < T[0] || v > T[1]) : (k.endsWith('Max') ? v > T : false)) fails.push(`${k} ${typeof v === 'number' ? +v.toFixed(3) : v} (target ${JSON.stringify(T)})`); }
  return { ...r, fails };
}
