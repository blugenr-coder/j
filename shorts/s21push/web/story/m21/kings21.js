// s21 "Never Stop Pushing" - THE LEANERS' RIG (web/story/m21/kings21.js). THREAT part.
// Install AFTER street21(E, ST) (it takes over SET.kings, SET.kings21, SET.poles21, SET.aimPoles21, SET.swing21 that street21 made):
//   import { street21 } from './m21/street21.js'; import { kings21 } from './m21/kings21.js';   ...   street21(E, ST); kings21(E);
// EVERYTHING IS A PURE FUNCTION OF STORY TIME T (absolute seconds, normally E.T). Every key below is a WORD time W(line, 'word')
// read from build/timing.json at install (never typed-in seconds); SET.K21.keys lists them.
//
// ---- the one call per frame -------------------------------------------------------------------------------------------------
//   SET.leaners21(T = E.T, o = {})  poses BOTH kings for story time T: the notch angle (b leads, a follows 3 frames later), the
//       detached pieces (fingertip / elbow / jewel: snapping, flying, resting where they landed), the swing-set swap, the final
//       hand-lacing, the poles (aimed on the stone; split poles as two halves + splinters, lying on the road afterwards), and
//       registers this frame's FX (pebble rain, base dust, constant dust trickle, the BONK ring, the camera shake).
//       Call it in the shot every frame BEFORE placing pushers on poles (SET.poles21[k].B / .C are fresh after it) and before cam().
//       If a frame does not call it, the FX are hidden (the kings keep their last pose). o: { th: force both angles (deg),
//       a / b: force one, fx: false (no FX this frame), shake: 0..n (multiplier, default 1), trickle: 0..n (default 1) }.
//   SET.kingAngle21(T, id)      the story angle (deg from vertical) of king id ('a' | 'b') at T. Story table (both equal):
//       0-12: 25 (line 3 BOOM = a 1.5 deg demo dip -> 26.5) / 13 BOOM -> 30 / 17 BOOM -> 35 / 20 BOOM -> 40 /
//       25 'began' -> 30 'BONK': the fall to the MEET (50, crowns touching; slow, accelerating; b and a together) / then locked.
//       Each drop = 0.3 s ease-in fall + a HARD STOP (4 % recoil, decays) that lands ON the BOOM word (king b; a 0.1 s later).
//   SET.K21 = { keys, events, fx: { shakeK, dustK, pebbleK, trickleK }, land: { tip, elbow, jewel, chimney }, meter, crownGap(T) }
//       keys: every story time this rig uses (seconds, from W()); events: [{ t, id, ... }] for the sound / cue parts:
//       'notch' (deep BOOM + shake + pebble rain; king, n), 'pebbles' (rain start), 'snap' (a stone piece cracks off), 'hit'
//       (piece lands: tip on the swing set, elbow on the bakery, jewel on Grandma's chimney / on the road), 'crack' (a pole
//       splits; key), 'fall' (the fall starts), 'bonk', 'settled' (trickle ends), 'grind' (hand lacing: t0..t1).
//
// ---- THE LOCKED METER CAMERA -------------------------------------------------------------------------------------------------
//   SET.meter21(o)  the ONE sub-shot spec for every meter shot (lines 0, 3, 15, 18, 20, 25, 30, 32): { tag: 'meter', P, L, fov,
//       drift: wander 0.004 (starts at 0 in every segment: every meter shot opens on the identical frame) } + o (only 'at' / tag /
//       thump / beats may be added). MAP.MeterP / MAP.MeterL / LAYOUT21.meter are set to the same numbers.
//       The frame: from 105 m south of the street middle, 28 m up (above the south tree belts), looking at (0, 44, 0): both
//       kings' heads + crowns in the top half (crowns at 30-40 % from the top), the gap dead centre, the town roofs across the
//       bottom third. Gap in frame widths: 25: 0.50 / 26.5: 0.47 / 30: 0.40 / 35: 0.30 / 40: 0.19 / 50: 0 (balls touching).
//
// ---- the poles ---------------------------------------------------------------------------------------------------------------
//   SET.poleSplit21 = { key: T }   the story schedule of the splits (defaults from W(): BAKERY at 16 'snapped'; line 24 CRACK x3 =
//       three middle poles; the chain "pole after pole down Main Street" W(24,'pole') .. W(25,'pushed') = every other pole, from
//       the middle out to the ends; the TOWNHALL pole (the Mayor's) LAST at W(25,'snapped')). The act part may change entries
//       (any time, or delete to keep a pole whole) before the first SET.leaners21 call.
//   A split = the pole breaks low (12-20 % up, max 8 m): the butt STUB falls flat into its own front yard (z +-8.0..8.6, along the
//       street, clear of fences / lamps), the long UPPER part drops off the stone (cap and all) and lands lying along the street on
//       its own lane of the road (packed so no two halves touch; cars / lamps avoided), 14 splinters burst from the break.
//       SET.poleDebris21(T) -> [{ key, a, b, r }] the lying halves (street-local segments) so walkers can avoid them.
//   SET.extraPole21(key, butt, king, contact, o)  one more pole like street21's (butt: street-local v3 on the ground; contact:
//       king-local point on the stone, e.g. v3(4, 20, -0.6) on the robe front); o.from = story time it appears (before it it is
//       hidden), o.split = its split time (or set SET.poleSplit21[key]). Returns the pole record (it joins SET.poles21).
//   SET.poleAttach21(id, x, y)  the king-local contact point on the robe front at lateral x (king's LEFT +), height y.
//
// ---- the pieces (one hit per notch; STAGING 1c) ------------------------------------------------------------------------------
//   notch one: king a TipL3 (left little fingertip) cracks on the BOOM, hangs, falls straight down and lands ON W(13,'crushed'):
//     the swing set swaps to t21_swing_crushed at that frame and the fingertip lies on top of it from then on.
//   notch two: king b ElbowL cracks off on the BOOM and drops onto the BAKERY on W(17,'flattened') (lies there; the props part
//     flattens the bakery on the same key: SET.K21.keys.elbowHit).
//   notch three: king a's Jewel swings out on its hinge on the BOOM, shears off, hits Grandma's chimney on W(20,'knocked')
//     (SET.K21.keys.jewelHit), bounces and lies on the road in front of her house.
//   King a's TipR3 is missing from frame 0 (it is the old fingertip beside Mr. Gary's pancake: props part).
//   The hand lacing: W(35,'nights') -> W(36,'tag'): a's right + b's left (south) and a's left + b's right (north) arms swing
//     forward-in until the hands meet palm to palm above the street middle (y 34), fingers along the partner's palm, thumbs over.
import { X0 } from './street21.js';

export function kings21(E, o = {}) {
  const { THREE, PI, v3, SET } = E;
  const clamp = E.clamp || ((x, a = 0, b = 1) => Math.min(b, Math.max(a, x)));
  const hash = E.hash || ((a, b) => { const s = Math.sin(a * 127.1 + b * 311.7) * 43758.5453; return s - Math.floor(s); });
  const K = SET.kings, MAP = SET.MAP, mn = SET.mn;
  if (!K || !K.a || !K.b) throw new Error('kings21: run street21(E) first');
  const G = E.world.getObjectByName('Main21'); const S0 = G.position.clone();
  E.world.updateMatrixWorld(true);                    // the place()d houses' children: fresh world matrices for the boxes / rays below
  const sm = u => (u = clamp(u), u * u * (3 - 2 * u));
  const eio = u => (u = clamp(u), u < 0.5 ? 4 * u * u * u : 1 - Math.pow(-2 * u + 2, 3) / 2);
  const _v = v3(), _v2 = v3(), _q = new THREE.Quaternion(), _q2 = new THREE.Quaternion(), _m = new THREE.Matrix4(), _e = new THREE.Euler(), _s = v3(1, 1, 1);
  const UP = v3(0, 1, 0), GRAV = 9.81;

  // ============================================================================================ the story keys (W)
  const TM = E.TIMING.timing, norm = w => w.toLowerCase().replace(/[^a-z0-9']/g, '');
  const W = (i, w, n = 0) => { for (const x of TM[i].words) if (norm(x.w) === w && n-- === 0) return x.s; throw new Error(`kings21: no word ${w} in line ${i}`); };
  const LEAD = 0.1;                                  // king a follows king b by 3 frames (30 fps)
  const keys = {
    demo: W(3, 'boom'), n1: W(13, 'boom'), n2: W(17, 'boom'), n3: W(20, 'boom'),
    tipHit: W(13, 'crushed'), elbowHit: W(17, 'flattened'), jewelHit: W(20, 'knocked'),
    bakerySnap: W(16, 'snapped'), split19: W(19, 'split'),
    crack: [W(24, 'crack', 0), W(24, 'crack', 1), W(24, 'crack', 2)], chain0: W(24, 'pole'), chain1: W(25, 'pushed'), lastPole: W(25, 'snapped'),
    fall0: W(25, 'began'), bonk: W(30, 'bonk'), dust0: W(32, 'dust'), settled: W(32, 'settled'),
    lace0: W(35, 'nights'), lace1: W(36, 'tag'),
  };
  // [stop time of the leading king b, angle before, angle after, shake amp, pebbles]
  const NOTCHES = [[keys.demo, 25, 26.5, 0.55, 0.35], [keys.n1, 26.5, 30, 1, 1], [keys.n2, 30, 35, 1, 1], [keys.n3, 35, 40, 1.1, 1]];
  const DROP = 0.3;
  const dropAng = (T, t1, a0, a1) => {               // t1 = the hard stop
    const u = (T - (t1 - DROP)) / DROP; if (u <= 0) return a0;
    if (u < 1) return a0 + (a1 - a0) * u * u;
    const r = T - t1; return a1 - (a1 - a0) * 0.04 * Math.exp(-r * 9) * Math.cos(r * 30); };
  const FALL_P = 2.5;
  SET.kingAngle21 = (T, id = 'b') => {
    if (T >= keys.fall0) {                          // the fall: both together, accelerating (u^2.5), hard stop ON the BONK, tiny recoil
      if (T >= keys.bonk) { const r = T - keys.bonk; return 50 - 0.12 * Math.exp(-r * 6) * Math.abs(Math.sin(r * 14)); }
      const u = (T - keys.fall0) / (keys.bonk - keys.fall0); return 40 + 10 * Math.pow(u, FALL_P); }
    let th = 25; const lag = id === 'a' ? LEAD : 0;
    for (const [t1, a0, a1] of NOTCHES) { if (T < t1 + lag - DROP) break; th = dropAng(T, t1 + lag, a0, a1); }
    return th; };

  // ============================================================================================ rest data + pieces
  for (const k of Object.values(K)) for (const n of Object.values(k.nodes)) if (!n.userData.rest) n.userData.rest = { p: n.position.clone(), q: n.quaternion.clone(), v: n.visible, par: n.parent };
  const restore = n => { const r = n.userData.rest; if (r.par && n.parent !== r.par) r.par.add(n); n.position.copy(r.p); n.quaternion.copy(r.q); n.scale.set(1, 1, 1); n.visible = r.v; };
  const ARMNODES = id => Object.values(K[id].nodes).filter(n => /^(Arm|Fore|Hand|Fing|Tip|Thumb|Elbow)/.test(n.name));
  const poseAt = th => { SET.kings21({ a: th, b: th }); for (const k of Object.values(K)) k.m.updateMatrixWorld(true); };
  // G-local world transform of a node at angle th (its rest pose)
  const gPose = (id, name, th) => { poseAt(th); const n = K[id].nodes[name]; n.updateMatrixWorld(true); const p = v3(), q = new THREE.Quaternion(), s = v3();
    n.matrixWorld.decompose(p, q, s); p.sub(S0); return { p, q }; };
  // a node's geometry box in its own frame (for resting it on a surface)
  const localBox = n => { const b = new THREE.Box3(); n.updateMatrixWorld(true); const inv = n.matrixWorld.clone().invert();
    n.traverse(c => { if (c.isMesh) { c.geometry.computeBoundingBox(); const bb = c.geometry.boundingBox.clone().applyMatrix4(_m.copy(inv).multiply(c.matrixWorld)); b.union(bb); } }); return b; };
  const gBox = ob => { const b = new THREE.Box3().setFromObject(ob); b.min.sub(S0); b.max.sub(S0); return b; };
  // resting orientation: the piece's local long axis `ax` laid along world `dir`, its local `upAx` pointing up
  const layQ = (ax, upAx, dir) => { const m = new THREE.Matrix4(); const X = dir.clone().normalize(), Y = UP.clone(), Z = X.clone().cross(Y).normalize();
    const L = new THREE.Matrix4().makeBasis(ax, upAx, ax.clone().cross(upAx).normalize()); m.makeBasis(X, Y, Z); return new THREE.Quaternion().setFromRotationMatrix(m.multiply(L.invert())); };
  // the bottom of a box (local) under orientation q: lowest y of its 8 corners relative to the origin
  const lowY = (box, q) => { let lo = 1e9; for (let i = 0; i < 8; i++) { _v.set(i & 1 ? box.max.x : box.min.x, i & 2 ? box.max.y : box.min.y, i & 4 ? box.max.z : box.min.z).applyQuaternion(q); lo = Math.min(lo, _v.y); } return lo; };
  const boxC = (box, q) => box.getCenter(v3()).applyQuaternion(q);
  const LAND = {};
  const SWINGQ = k => new THREE.Quaternion().setFromEuler(new THREE.Euler(-1.25 * Math.sin(clamp(k) * PI * 0.5), 0, 0.15 * clamp(k)));
  const pieces = [];
  // generic piece: snap (crack jolt) at tSnap, release at tRel (ballistic to hit point at tHit), then a hop (optional) and rest.
  const mkPiece = (id, name, d) => { const n = K[id].nodes[name]; if (!n) { console.warn('kings21: no node ' + name); return null; }
    const pc = { id, name, n, ...d }; pieces.push(pc); return pc; };

  // ---- notch one: the fingertip onto the swing set
  { const th = 30, s0 = gPose('a', 'TipL3', th), n = K.a.nodes.TipL3; const bx = localBox(n);
    const sw = SET.swingCrushed21 || SET.swing21; let top = 0.6, cx = MAP.Backyard.x - S0.x, cz = MAP.Backyard.z - S0.z;
    if (sw) { const vis = sw.visible; sw.visible = true; const b = gBox(sw); sw.visible = vis; top = b.max.y; cx = (b.min.x + b.max.x) / 2; cz = (b.min.z + b.max.z) / 2; }
    const qL = layQ(v3(0, -1, 0), v3(0, 0, 1), v3(1, 0, 0.35));     // lies on its side, nail up, along the street (a little skewed)
    const lo = lowY(bx, qL), c = boxC(bx, qL);
    const pRest = v3(cx - c.x, top - lo + 0.02, cz - c.z);
    const tf = Math.sqrt(2 * Math.max(0.5, s0.p.y - pRest.y) / GRAV);
    LAND.tip = { p: pRest, q: qL, top };
    mkPiece('a', 'TipL3', { tSnap: keys.n1 + LEAD, tRel: keys.tipHit - tf, tHit: keys.tipHit, from: s0, to: { p: pRest, q: qL }, jolt: [0.14, 0, 0.1], spin: [1.1, 0.2, 0.6] }); }
  // ---- notch two: the elbow onto the bakery
  { const th = 35, s0 = gPose('b', 'ElbowL', th), n = K.b.nodes.ElbowL; const bx = localBox(n);
    const lot = SET.lots21 && SET.lots21.BAKERY; let cx = MAP.Bakery.x - S0.x, cz = MAP.Bakery.z - S0.z, topY = 3.2;
    if (lot && lot.ob) { const b = gBox(lot.ob); cx = (b.min.x + b.max.x) / 2; cz = (b.min.z + b.max.z) / 2; }
    const qL = s0.q.clone().multiply(_q.setFromAxisAngle(v3(1, 0, 0), 0.5));
    const lo = lowY(bx, qL), c = boxC(bx, qL);
    const pRest = v3(cx - c.x, topY - lo, cz - c.z);
    LAND.elbow = { p: pRest, q: qL, top: topY, centre: v3(cx, topY, cz) };
    mkPiece('b', 'ElbowL', { tSnap: keys.n2, tRel: keys.n2 + 0.06, tHit: keys.elbowHit, from: s0, to: { p: pRest, q: qL }, jolt: [0, 0, 0.06], spin: [0.9, 0.3, -0.4] }); }
  // ---- notch three: the jewel onto Grandma's chimney, then the road
  { const th = 40, s0 = gPose('a', 'Jewel', th);
    const g = SET.lots21 && SET.lots21.GRANDMA; let ch = v3(-14.5, 11.5, 14.0);
    if (g && g.ob) { let best = null; g.ob.traverse(c => { if (c.isMesh && /chim/i.test(c.name + ' ' + (c.material && c.material.name))) { const b = gBox(c); if (!best || b.max.y > best.max.y) best = b; } });
      if (best) ch = v3((best.min.x + best.max.x) / 2, best.max.y - 0.4, (best.min.z + best.max.z) / 2);
      else { const b = gBox(g.ob); ch = v3(-14.5 - 3.0, b.max.y - 1.0, (b.min.z + b.max.z) / 2 - 2); } }
    if (SET.chimney21Pt) ch = SET.chimney21Pt.clone();
    const n = K.a.nodes.Jewel, bx = localBox(n);
    const qL = layQ(v3(1, 0, 0), v3(0, 0, -1), v3(1, 0, -0.2));      // the gem lies flat on its back face, facets up
    const lo = lowY(bx, qL), c = boxC(bx, qL);
    const road = v3(-17.2, 0.02, 2.6), pRest = v3(road.x - c.x, road.y - lo + 0.01, road.z - c.z);
    // the hit point: the jewel centre arrives 1.0 m above the chimney's top, a little to the street side
    const pHit = v3(ch.x - c.x, ch.y + 1.4, ch.z - 0.8);
    LAND.jewel = { p: pRest, q: qL }; LAND.chimney = ch;
    n.quaternion.copy(n.userData.rest.q).multiply(SWINGQ(1)); const s1 = gPose('a', 'Jewel', th); restore(n);
    mkPiece('a', 'Jewel', { tSnap: keys.n3 + LEAD, tRel: keys.n3 + LEAD + 0.38, tHit: keys.jewelHit, from: s1, to: { p: pHit, q: s0.q.clone().multiply(_q.setFromEuler(_e.set(2.2, 1.3, 0.4))) },
      hop: { t: 0.95, to: { p: pRest, q: qL }, apex: 4.5 }, swing: true, spin: [2.2, 1.3, 0.4] }); }
  poseAt(25);

  // piece pose at T (null = at rest on the king)
  const piecePose = (pc, T) => {
    if (T < pc.tSnap) return null;
    if (T < pc.tRel) { if (pc.swing) return { swing: clamp((T - pc.tSnap) / (pc.tRel - pc.tSnap)) }; return { jolt: Math.min(1, (T - pc.tSnap) / 0.08) }; }
    const A = pc.from, B = pc.to;
    if (T < pc.tHit) { const tf = pc.tHit - pc.tRel, t = T - pc.tRel, u = t / tf;
      // ballistic: p(t) = A + v0 t - g t^2 / 2 with p(tf) = B
      const v0 = B.p.clone().sub(A.p).multiplyScalar(1 / tf); v0.y += 0.5 * GRAV * tf;
      const p = A.p.clone().addScaledVector(v0, t); p.y -= 0.5 * GRAV * t * t;
      const q = A.q.clone().slerp(B.q, sm(u)); return { p, q }; }
    if (pc.hop && T < pc.tHit + pc.hop.t) { const t = T - pc.tHit, u = t / pc.hop.t, P1 = pc.hop.to;
      const p = B.p.clone().lerp(P1.p, u); p.y += 4 * pc.hop.apex * u * (1 - u) * (1 - u * 0.25) + (P1.p.y - B.p.y) * 0;
      const q = B.q.clone().slerp(P1.q, eio(u)); return { p, q }; }
    const R = pc.hop ? pc.hop.to : B; return { p: R.p, q: R.q }; };

  // ============================================================================================ arms: the final hand lacing (solved)
  // parameters per arm: [arm pitch (about the shoulder's lateral x), arm roll in/out (about the forward z), fore bend (about x),
  // hand roll (about the forearm axis y), hand pitch, hand yaw]
  const ARM = { a: { L: null, R: null }, b: { L: null, R: null } };
  const setArm = (id, sd, P, k = 1) => { const nd = K[id].nodes; const A = nd['Arm' + sd], F = nd['Fore' + sd], H = nd['Hand' + sd];
    restoreArm(id, sd);
    A.quaternion.multiply(_q.setFromEuler(_e.set(P[0] * k, 0, P[1] * k)));
    F.quaternion.multiply(_q.setFromEuler(_e.set(P[2] * k, 0, 0)));
    // the forearm's own long axis (local, from the elbow toward the wrist): roll the hand about it
    H.quaternion.multiply(_q.setFromEuler(_e.set(P[4] * k, P[3] * k, P[5] * k, 'YXZ'))); };
  const restoreArm = (id, sd) => { for (const n of ARMNODES(id)) if (n.name.endsWith(sd) || new RegExp('^(Fing|Tip)' + sd + '\\d$').test(n.name)) if (n.userData.rest && n.parent === n.userData.rest.par) { n.position.copy(n.userData.rest.p); n.quaternion.copy(n.userData.rest.q); } };
  // the hand frame in G-local coords: palm centre, finger direction (wrist -> knuckles), palm normal (+y blender = back of hand? the
  // hand box's thin axis)
  const handBoxes = {};
  const handFrame = (id, sd) => { const H = K[id].nodes['Hand' + sd]; if (!handBoxes[id + sd]) handBoxes[id + sd] = localBox(H);
    H.updateMatrixWorld(true); const b = handBoxes[id + sd], c = b.getCenter(v3());
    const p = c.clone().applyMatrix4(H.matrixWorld).sub(S0);
    const q = H.getWorldQuaternion(new THREE.Quaternion());
    // the hand's long axis = local -y (it hangs from the wrist), its thin axis = local z (forward), its width = local x
    return { p, f: v3(0, -1, 0).applyQuaternion(q), n: v3(0, 0, 1).applyQuaternion(q), w: v3(1, 0, 0).applyQuaternion(q), b }; };
  // solve: hand palm centre at T, fingers along dirF, thin axis (palm normal) along dirN (+-z world)
  const solveArm = (id, sd, target, dirF, dirN, P0 = [-1.6, 0, -0.3, 0, 0, 0], signed = false, iters = 300) => {
    let P = P0.slice();
    const err = Q => { setArm(id, sd, Q); K[id].m.updateMatrixWorld(true); const h = handFrame(id, sd); const dn = h.n.dot(dirN);
      return h.p.distanceToSquared(target) + 80 * (1 - h.f.dot(dirF)) + 80 * (1 - (signed ? dn : Math.abs(dn))); };
    let e0 = err(P), st = [0.3, 0.25, 0.3, 0.6, 0.3, 0.3];
    for (let it = 0; it < iters; it++) { let imp = false;
      for (let j = 0; j < 6; j++) for (const sg of [1, -1]) { const Q = P.slice(); Q[j] += sg * st[j]; const e = err(Q); if (e < e0) { e0 = e; P = Q; imp = true; } }
      if (!imp) { for (let j = 0; j < 6; j++) st[j] *= 0.6; if (st[0] < 2e-5) break; } }
    setArm(id, sd, P); K[id].m.updateMatrixWorld(true); const h = handFrame(id, sd);
    restoreArm(id, sd); return { P, err: Math.sqrt(Math.max(0, e0)), h }; };
  // the meet point: above the street middle, yM up, on each side line (z = +-zS); the palms touch on the plane z = +-zS (gap)
  // off: a's hand centre `off` m on a's side of the middle (b's mirrored): the fingers lie along the partner's palm, short of its cuff
  // The motion: NK keyframes solved along a STRAIGHT rising world path from the hanging hand to the meet (joint-space blending alone
  // swung the hands down through the roofs at mid-lace), each warm-started from the previous one; frames blend neighbouring keys.
  const LACE = { yM: 34, zS: 21.5, off: 3.0, gap: 0.08, NK: 14 };
  const solveLace = (oo = {}) => { Object.assign(LACE, oo); const { yM, zS, off, gap, NK } = LACE; const rep = [];
    poseAt(50); const hb = localBox(K.a.nodes.HandR); const th = (hb.max.z - hb.min.z) / 2 + gap / 2;
    for (const [side, sdA, sdB] of [[1, 'R', 'L'], [-1, 'L', 'R']]) {   // south: a.R + b.L ; north: a.L + b.R
      const zc = side * zS;
      for (const [id, sd, tgt, dF] of [['a', sdA, v3(-off, yM, zc + side * th), v3(1, 0, 0)], ['b', sdB, v3(off, yM, zc - side * th), v3(-1, 0, 0)]]) {
        restoreArm(id, sd); K[id].m.updateMatrixWorld(true); const h0 = handFrame(id, sd);
        const fin = solveArm(id, sd, tgt, dF, v3(0, 0, 1));
        const nF = fin.h.n.clone(), keysA = [{ s: 0, P: [0, 0, 0, 0, 0, 0] }]; let P = [0, 0, 0, 0, 0, 0], worst = 0;
        for (let i = 1; i < NK; i++) { const u = i / (NK - 1);
          const tp = h0.p.clone().lerp(tgt, u);
          const f = h0.f.clone().lerp(dF, u).normalize(), n = h0.n.clone().lerp(nF, u).normalize();
          const r = solveArm(id, sd, tp, f, n, i === NK - 1 ? fin.P : P, true, 200); P = r.P; keysA.push({ s: u, P }); worst = Math.max(worst, r.err); }
        ARM[id][sd] = keysA; rep.push([id + sd, +fin.err.toFixed(3), +worst.toFixed(3)]); } }
    poseAt(25); return rep; };
  const armAt = (keysA, s) => { const n = keysA.length - 1, x = clamp(s) * n, i = Math.min(n - 1, Math.floor(x)), f = x - i;
    const A = keysA[i].P, B = keysA[i + 1].P; return A.map((a, j) => a + (B[j] - a) * f); };
  solveLace();
  // fingers + thumbs at the lace: back to their rest pose (straight), the hands pressed palm to palm
  const laceHands = (id, sd, k) => { const nd = K[id].nodes; const sx = sd === 'L' ? 1 : -1;
    // (straight: any curl would push the fingertips into the partner's palm; the hands press palm to palm)
    for (let f = 0; f < 4; f++) { const F = nd['Fing' + sd + f], Tt = nd['Tip' + sd + f]; if (F && F.parent === F.userData.rest.par) F.quaternion.copy(F.userData.rest.q);
      if (Tt && Tt.parent === Tt.userData.rest.par) Tt.quaternion.copy(Tt.userData.rest.q); } };

  // ============================================================================================ THE POLES: attach points + split
  const poles = SET.poles21 || [];
  SET.poleAttach21 = (id, x, y) => v3(x, y, -0.6);
  const LAMPS = (SET.lamps21 || []).filter(Boolean).map(l => l.position.clone().sub(S0));
  const OBST = [...LAMPS.map(p => ({ x: p.x, z: p.z, r: 0.45 })), { x: -21, z: -7.0, r: 0.5 }, { x: 34, z: 7.0, r: 0.5 }];
  const CARS = [{ x: -34, z: -3.6, hx: 2.6, hz: 1.2 }, { x: 20.5, z: 3.6, hx: 2.6, hz: 1.2 }];
  const sched = SET.poleSplit21 = SET.poleSplit21 || {};
  { const keysOf = poles.map(p => p.key).filter(k => k !== 'FAMILY' || true);
    if (keysOf.includes('BAKERY') && sched.BAKERY === undefined) sched.BAKERY = keys.bakerySnap;
    // CRACK x3: three middle poles (the nearest the middle, alternating sides)
    const rest = keysOf.filter(k => k !== 'BAKERY' && k !== 'TOWNHALL' && sched[k] === undefined);
    const lx = k => { const p = poles.find(q => q.key === k); return Math.abs(p.butt.x); };
    rest.sort((a, b) => lx(a) - lx(b));
    const three = rest.slice(0, 3); three.forEach((k, i) => sched[k] = keys.crack[i]);
    const chain = rest.slice(3); chain.forEach((k, i) => sched[k] = keys.chain0 + (keys.chain1 - keys.chain0) * (i + 0.5) / chain.length);
    if (keysOf.includes('TOWNHALL') && sched.TOWNHALL === undefined) sched.TOWNHALL = keys.lastPole; }
  // per-pole split geometry (lazy: computed at its first split frame from the pole as it stood at the snap time; pure)
  const SPL = {}, LANES = { lanes: {}, placed: [] };
  const roadY = z => (Math.abs(z) <= 5 ? 0.02 : (Math.abs(z) <= 7.5 ? 0.12 : 0.0));
  const laneList = [-4.05, -3.15, -2.25, -1.35, -0.45, 0.45, 1.35, 2.25, 3.15, 4.05, -5.95, 5.95];
  const segFree = (x0, x1, z, r) => { const lo = Math.min(x0, x1) - 0.6, hi = Math.max(x0, x1) + 0.6;
    for (const o of OBST) if (o.x > lo - o.r && o.x < hi + o.r && Math.abs(o.z - z) < r + o.r + 0.15) return false;
    for (const c of CARS) if (c.x + c.hx > lo && c.x - c.hx < hi && Math.abs(c.z - z) < c.hz + r + 0.15) return false;
    for (const s of LANES.placed) if (Math.abs(s.z - z) < 2 * r + 0.1 && s.hi > lo && s.lo < hi) return false;
    return true; };
  const shaftG = poles[0] ? poles[0].shaft.geometry : new THREE.CylinderGeometry(0.38, 0.43, 1, 20).translate(0, 0.5, 0);
  const capBox = poles[0] && poles[0].cap ? localBox(poles[0].cap).getSize(v3()) : v3(1.5, 0.5, 1.5);
  const capR = Math.max(capBox.x, capBox.z, 0.86) / 2;
  const splitGeom = (p, tS) => {
    if (SPL[p.key] && SPL[p.key].tS === tS) return SPL[p.key];
    // the pole as it stood at tS
    const thA = SET.kingAngle21(tS, 'a'), thB = SET.kingAngle21(tS, 'b'); SET.kings21({ a: thA, b: thB }); K[p.king].m.updateMatrixWorld(true);
    const C = K[p.king].m.localToWorld(v3().copy(p.contact)).sub(S0), B = p.butt.clone().add(v3(0, 0.62, 0));
    const d = C.clone().sub(B), len = d.length(); d.normalize();
    const hk = hash(p.key.length * 13 + p.butt.x, p.butt.z);
    const Ls = Math.min(8.0, len * (0.12 + 0.08 * hk)), Lu = len - Ls - 0.9;
    const Pb = B.clone().addScaledVector(d, Ls);
    const row = Math.sign(p.butt.z) || 1, toK = Math.sign(C.x - B.x) || 1;
    // the stub lies along the street in its own yard: from the butt toward the king, ending at z = row * 8.0
    const stubEnd = v3(B.x + toK * Math.sqrt(Math.max(0.01, Ls * Ls - 0.36)), 0.45, row * 8.0);
    // the upper part: a lane on the road (packed), lying along x with its TOP end at the contact's x (clamped off the hem)
    // the top end lies toward its king, the foot toward the middle; the pair may slide along the street up to 24 m to find room
    const kx = p.king === 'a' ? -1 : 1, x0 = clamp(C.x, -64.8, 64.8);
    const nat = clamp(C.z, -4.0, 4.0);
    let best = null;
    for (const z of laneList) for (let sh = 0; sh <= 24; sh += 1.5) for (const sg of sh ? [1, -1] : [1]) {
      let xt = x0 + sg * sh; xt = kx < 0 ? Math.max(xt, -64.8) : Math.min(xt, 64.8); const xf = xt - kx * Lu;
      if (Math.abs(xf) > 64.8) continue;
      const cost = Math.abs(z - nat) * 1.0 + sh * 0.6 + (Math.abs(z) > 5 ? 3 : 0);
      if (best && cost >= best.cost) continue;
      if (segFree(xt, xf, z, 0.45 + 0.05)) best = { z, xt, xf, cost }; }
    // act2: a pole placed late (L19's MORE0 / MORE1) may find every lane packed at the default clearance: retry with the poles'
    // real radius (0.43: lanes 0.9 apart leave a gap), so it lies beside its neighbours instead of inside one at z = 0
    // (and the caps, wider than the shaft, kept clear: mine off the neighbours' shafts, theirs off mine)
    const capFree = (xt, xf, z) => { const lo = Math.min(xt, xf), hi = Math.max(xt, xf), cz = capR + 0.43 + 0.08;
      for (const s of LANES.placed) { if (Math.abs(s.z - z) >= cz) continue;
        if (xt > s.lo - 1.4 && xt < s.hi + 1.4) return false; if (s.top !== undefined && s.top > lo - 1.4 && s.top < hi + 1.4) return false; }
      return true; };
    if (!best) for (const z of laneList) for (let sh = 0; sh <= 24; sh += 1.5) for (const sg of sh ? [1, -1] : [1]) {
      let xt = x0 + sg * sh; xt = kx < 0 ? Math.max(xt, -64.8) : Math.min(xt, 64.8); const xf = xt - kx * Lu;
      if (Math.abs(xf) > 64.8) continue;
      const cost = Math.abs(z - nat) * 1.0 + sh * 0.6 + (Math.abs(z) > 5 ? 3 : 0);
      if (best && cost >= best.cost) continue;
      if (segFree(xt, xf, z, 0.39) && capFree(xt, xf, z)) best = { z, xt, xf, cost }; }
    if (!best) { best = { z: 0, xt: x0, xf: x0 - kx * Lu }; console.warn('kings21: no free lane for pole', p.key); }
    const lane = best.z, xt = best.xt, xf = best.xf;
    LANES.placed.push({ key: p.key, z: lane, lo: Math.min(xt, xf), hi: Math.max(xt, xf), top: xt });
    const yl = roadY(lane) + 0.43, ytop = roadY(lane) + Math.max(0.43, capR + 0.01);
    const g = { tS, C, B, d, len, Ls, Lu, Pb, stubEnd, top1: v3(xt, ytop, lane), foot1: v3(xf, yl, lane), lane, toK, row,
      tStub: 0.9 + 0.5 * hash(hk, 3), tTop: Math.sqrt(2 * Math.max(1, C.y - yl) / GRAV) * 1.05, tFoot: Math.sqrt(2 * Math.max(0.3, Pb.y - yl) / GRAV) * 1.1 };
    // the halves' meshes (created once per pole)
    if (!p.h21) { const mat = p.mat;
      const lo = new THREE.Mesh(shaftG, mat), up = new THREE.Mesh(shaftG, mat); lo.castShadow = up.castShadow = true; lo.receiveShadow = up.receiveShadow = true;
      lo.name = 'Pole21Stub_' + p.key; up.name = 'Pole21Up_' + p.key; G.add(lo); G.add(up); lo.visible = up.visible = false;
      p.h21 = { lo, up }; }
    SPL[p.key] = g; return g; };
  // splinters: thin slivers (instanced), pale broken-wood colour
  const NSPL = 14 * 40, splG = new THREE.BoxGeometry(0.08, 0.06, 0.62); splG.translate(0, 0, 0);
  const splM = new THREE.MeshStandardMaterial({ color: 0xd9b98a, roughness: 0.85 });
  const SPLI = new THREE.InstancedMesh(splG, splM, NSPL); SPLI.count = 0; SPLI.frustumCulled = false; SPLI.castShadow = true; SPLI.name = 'Splinters21'; G.add(SPLI);
  const poseCyl = (mesh, a, dir, L) => { mesh.position.copy(a); mesh.quaternion.setFromUnitVectors(UP, dir); mesh.scale.set(1, L, 1); mesh.visible = true; };
  let prepared = false;
  const prepare = () => { prepared = true; const list = poles.filter(p => sched[p.key] !== undefined).sort((a, b) => sched[a.key] - sched[b.key]);
    for (const p of list) splitGeom(p, sched[p.key]); };
  const poleFrame = (T) => {
    if (!prepared) prepare();
    let ns = 0;
    // first: every pole whole and aimed (street21), then the split ones
    for (const p of poles) { const tS = sched[p.key]; if (p.from21 !== undefined) p.on = T >= p.from21; if (tS !== undefined) p.on = T < tS && (p.from21 === undefined || T >= p.from21);
      if (p.h21) p.h21.lo.visible = p.h21.up.visible = false; }
    SET.aimPoles21();
    for (const p of poles) { const tS = sched[p.key]; if (tS === undefined || T < tS) continue;
      const g = splitGeom(p, tS), t = T - tS; SET.kings21({ a: SET.kingAngle21(T, 'a'), b: SET.kingAngle21(T, 'b') });
      p.bt.visible = true; p.bt.position.copy(p.butt); p.bt.quaternion.identity();
      // the stub: rotates about the butt from the pole direction down to its lying direction (ease-in: it falls)
      const dStub1 = g.stubEnd.clone().sub(g.B).normalize();
      const us = clamp(t / g.tStub), k = us * us, bounce = t > g.tStub ? 0.04 * Math.exp(-(t - g.tStub) * 8) * Math.abs(Math.sin((t - g.tStub) * 18)) : 0;
      const jolt = t < 0.07 ? (t / 0.07) : 1;
      const dS = g.d.clone().lerp(dStub1, Math.min(1, k * jolt) - bounce).normalize();
      poseCyl(p.h21.lo, g.B, dS, g.Ls);
      if (p.band) { p.band.visible = true; p.band.quaternion.setFromUnitVectors(UP, dS); p.band.position.set(0, 0.62, 0).addScaledVector(dS, -0.45); }
      // the upper part: the foot and the top each fall (gravity) while sliding into the lane (ease-out); drawn foot -> top, length Lu
      const uf = clamp(t / g.tFoot), ut = clamp(t / g.tTop);
      const F = g.Pb.clone().lerp(g.foot1, 1 - (1 - uf) * (1 - uf)); F.y = Math.max(g.foot1.y, g.Pb.y - 0.5 * GRAV * t * t);
      const Tp = g.C.clone().addScaledVector(g.d, -0.9).lerp(g.top1, 1 - (1 - ut) * (1 - ut)); Tp.y = Math.max(g.top1.y, g.C.y - 0.9 - 0.5 * GRAV * t * t);
      if (t >= g.tFoot) F.y = g.foot1.y; if (t >= g.tTop) Tp.y = g.top1.y;
      const dU = Tp.clone().sub(F).normalize();
      poseCyl(p.h21.up, F, dU, g.Lu);
      // the cap rides the top end (its plate off the stone now)
      p.cap.visible = true; p.cap.quaternion.setFromUnitVectors(UP, dU); p.cap.position.copy(F).addScaledVector(dU, g.Lu + 0.6);
      if (p.chock) p.chock.rotation.set(0, Math.atan2(g.d.x, g.d.z), 0);
      // splinters from the break point
      if (t < 6) for (let j = 0; j < 14 && ns < NSPL; j++) { const h1 = hash(j, g.Ls * 7), h2 = hash(j + 30, g.len), h3 = hash(j + 60, g.B.x);
        const ang = h1 * 2 * PI, sp = 3 + 6 * h2, vy = 2 + 5 * h3; const vx = Math.cos(ang) * sp, vz = Math.sin(ang) * sp;
        const yg = roadY(g.Pb.z + vz * 0.5) + 0.036; const tl = (vy + Math.sqrt(vy * vy + 2 * GRAV * Math.max(0, g.Pb.y - yg))) / GRAV, tt = Math.min(t, tl);
        _v.set(g.Pb.x + vx * tt, Math.max(yg, g.Pb.y + vy * tt - 0.5 * GRAV * tt * tt), g.Pb.z + vz * tt);
        if (t >= tl) _q.setFromEuler(_e.set(0, ang, 0)); else _q.setFromEuler(_e.set(tt * 9 * h2, ang + tt * 4, tt * 7 * h3));
        _m.compose(_v, _q, _s.set(1, 1, 0.5 + 0.7 * h3)); SPLI.setMatrixAt(ns++, _m); } }
    SPLI.count = ns; SPLI.visible = ns > 0; SPLI.instanceMatrix.needsUpdate = true; };
  SET.poleDebris21 = T => { if (!prepared) prepare(); const out = []; for (const p of poles) { const tS = sched[p.key]; if (tS === undefined || T < tS) continue; const g = splitGeom(p, tS);
      out.push({ key: p.key + ':stub', a: g.B.clone(), b: g.stubEnd.clone(), r: 0.43 }, { key: p.key + ':up', a: g.foot1.clone(), b: g.top1.clone(), r: 0.43 }); } return out; };
  SET.extraPole21 = (key, butt, king, contact, oo = {}) => { const src = poles[0]; if (!src) return null;
    const mat = src.mat.clone(); mat.map = src.mat.map.clone(); mat.map.needsUpdate = true;
    const shaft = new THREE.Mesh(src.shaft.geometry, mat); shaft.castShadow = shaft.receiveShadow = true; shaft.name = 'Pole21_' + key; G.add(shaft);
    const cap = src.cap.clone(true); G.add(cap); const bt = src.bt.clone(true); G.add(bt);
    const p = { key, butt: butt.clone(), king, contact: contact.clone(), shaft, cap, bt, band: bt.getObjectByName('PoleBand'), chock: bt.getObjectByName('Chock'), mat, on: true, u: contact.y };
    if (oo.from !== undefined) p.from21 = oo.from; if (oo.split !== undefined) sched[key] = oo.split;
    poles.push(p); return p; };

  // ============================================================================================ FX
  const FX = SET.K21FX = { shakeK: 1, dustK: 1, pebbleK: 1, trickleK: 1, stamp: -1, T: 0, shakes: [] };
  const dustTex = E.canvasTex(128, 128, (g, w, h) => { const id = g.createImageData(w, h);
    const L = [[0, 0.05, 0.52], [-0.38, 0.2, 0.36], [0.4, 0.18, 0.36], [-0.18, -0.3, 0.38], [0.22, -0.26, 0.36]];
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const dx = (x - w / 2) / (w / 2), dy = (y - h / 2) / (h / 2);
      let a = 0; for (const [cx, cy, r] of L) a = Math.max(a, clamp((r - Math.hypot(dx - cx, dy - cy)) / (r * 0.75)));
      const n = 0.88 + 0.12 * Math.sin(x * 0.29 + Math.sin(y * 0.21) * 3) * Math.sin(y * 0.25 + Math.sin(x * 0.17) * 2.5);
      const sh = 0.8 + 0.2 * (1 - (dy + 1) / 2); const i = (y * w + x) * 4;
      id.data[i] = 255 * sh; id.data[i + 1] = 255 * sh; id.data[i + 2] = 255 * sh; id.data[i + 3] = 255 * clamp(a * n); }
    g.putImageData(id, 0, 0); });
  const mkSprites = (n, name, ro = 6) => { const out = []; for (let k = 0; k < n; k++) { const sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: dustTex, transparent: true, depthWrite: false, opacity: 0, fog: true }));
      sp.visible = false; sp.renderOrder = ro; sp.name = name; sp.frustumCulled = false; G.add(sp); out.push(sp); } return out; };
  const DUST = mkSprites(420, 'KingDust21');
  // pebbles: chipped marble bits (jittered dodecahedra), the kings' colour
  const pebG = (() => { const g = new THREE.DodecahedronGeometry(0.5, 0); const P = g.attributes.position;
    for (let i = 0; i < P.count; i++) { const x = P.getX(i), y = P.getY(i), z = P.getZ(i), j = 0.8 + 0.4 * hash(Math.round(x * 40 + y * 23), Math.round(z * 37));
      P.setXYZ(i, x * j * 1.2, y * j * 0.75, z * j); } g.computeVertexNormals(); return g; })();
  const pebM = new THREE.MeshStandardMaterial({ color: 0xb4afa8, roughness: 0.5 });
  const NPEB = 520, PEB = new THREE.InstancedMesh(pebG, pebM, NPEB); PEB.count = 0; PEB.frustumCulled = false; PEB.castShadow = true; PEB.name = 'Pebbles21'; G.add(PEB);
  // ---- the pebble rain per notch: precomputed (deterministic): spawn on the king's surfaces at the post-notch angle, ballistic,
  // landing height from a downward ray against the houses (roofs) or the ground, one bounce, rest
  const rc = new THREE.Raycaster(); const HOUSES = (SET.houses21 || []).filter(Boolean);
  const landY = (x, z) => { rc.set(v3(x, 120, z).add(S0), v3(0, -1, 0)); rc.far = 130; const hit = rc.intersectObjects(HOUSES, true)[0];
    const g = roadY(z); return hit ? Math.max(g, hit.point.y - S0.y) : g; };
  const RAIN = [];
  NOTCHES.forEach(([t1, a0, a1, shk, pk], ni) => {
    for (const id of ['a', 'b']) { const tStop = t1 + (id === 'a' ? LEAD : 0); SET.kings21({ a: a1, b: a1 }); K[id].m.updateMatrixWorld(true);
      const N = Math.round(110 * pk), sgn = id === 'a' ? 1 : -1;
      for (let k = 0; k < N; k++) { const h = j => hash(k * 7.3 + ni * 101 + (id === 'a' ? 0 : 53), j);
        // spawn: 0.55 robe front / 0.25 shoulders + arms / 0.2 crown + head (flung toward the middle)
        const r0 = h(1); let lp, vOut;
        if (r0 < 0.55) { const y = 6 + 50 * h(2), wdt = 26 - 10 * (y / 60); lp = v3((h(3) * 2 - 1) * wdt, y, 1.2); vOut = 1 + 3 * h(4); }
        else if (r0 < 0.8) { const s = h(3) < 0.5 ? -1 : 1; lp = v3(s * (14 + 13 * h(2)), 44 + 18 * h(5), -8 + 10 * h(6)); vOut = 2 + 3 * h(4); }
        else { lp = v3((h(3) * 2 - 1) * 8, 66 + 14 * h(2), 2 + 6 * h(5)); vOut = 5 + 7 * h(4); }
        const P0 = K[id].m.localToWorld(lp.clone()).sub(S0);
        const v0 = v3(sgn * vOut, -0.5 + 2.5 * h(7), (h(8) * 2 - 1) * 2.5);
        // landing: solve y(t) = ylan with ylan from a ray at the landing xz (2 iterations)
        let yl = 0.1, tl = 0; for (let it = 0; it < 3; it++) { tl = (v0.y + Math.sqrt(v0.y * v0.y + 2 * GRAV * Math.max(0.1, P0.y - yl))) / GRAV; yl = landY(P0.x + v0.x * tl, P0.z + v0.z * tl); }
        const sz = 0.45 + 1.1 * h(9) * h(10) + 0.25 * h(11);
        RAIN.push({ n: ni, t0: tStop + 0.04 + 1.1 * h(12) * h(12), P0, v0, tl, yl, sz, s: k + ni * 1000 + (id === 'a' ? 0 : 500), vi: -(v0.y - GRAV * tl) });
      } } });
  poseAt(25);
  const rainPose = (r, t) => { // t since spawn; -> [x, y, z] or null
    if (t < 0) return null; const sc = r.sz;
    if (t <= r.tl) return [r.P0.x + r.v0.x * t, r.P0.y + r.v0.y * t - 0.5 * GRAV * t * t, r.P0.z + r.v0.z * t, t];
    const xl = r.P0.x + r.v0.x * r.tl, zl = r.P0.z + r.v0.z * r.tl, vb = Math.min(4.5, 0.32 * r.vi), tb = 2 * vb / GRAV, t2 = t - r.tl;
    const yr = r.yl + 0.35 * sc;
    if (t2 < tb) return [xl + r.v0.x * 0.3 * t2, yr + vb * t2 - 0.5 * GRAV * t2 * t2, zl + r.v0.z * 0.3 * t2, r.tl];
    return [xl + r.v0.x * 0.3 * tb, yr, zl + r.v0.z * 0.3 * tb, r.tl]; };
  // dust trickle emitters (king-local): the chin / beard, the shoulder edges, the arms, the hands, the crown rim
  const EMIT = [[0, 56.5, 3.5], [-6, 63, 1.5], [6, 63, 1.5], [-27, 61, -6], [27, 61, -6], [-27, 52, 2], [27, 52, 2], [-21.5, 40, 1.5], [21.5, 40, 1.5],
    [-21.5, 22.5, 6], [21.5, 22.5, 6], [-12, 56, 1.0], [12, 56, 1.0], [0, 76.5, 0], [-20, 30, 1.2], [20, 30, 1.2]];
  // base dust ring along each hem's front edge + under the lifted train
  const hemPts = []; for (let k = 0; k < 22; k++) { const u = (k + 0.5) / 22; hemPts.push([(u * 2 - 1) * 26.5, 0, 0.5]); }
  for (let k = 0; k < 10; k++) { const u = (k + 0.5) / 10; hemPts.push([(k % 2 ? 1 : -1) * 26.5, 0, -2 - 26 * u]); }

  const dustCol = new THREE.Color(), nightDust = new THREE.Color(0x9aa2b4), duskDust = new THREE.Color(0xc9bba8), sunDust = new THREE.Color(0xf2e2cc);
  const frameFX = (T, o) => {
    const night = !!(E.curLook && E.curLook.night); dustCol.copy(night ? nightDust : (E.curLookName === 'fsun' ? sunDust : duskDust));
    let nd = 0, np = 0; const shakes = FX.shakes = [];
    const put = (x, y, z, sz, op, rot) => { if (nd >= DUST.length || op <= 0.004) return; const sp = DUST[nd++]; sp.position.set(x, y, z); sp.scale.set(sz, sz * 0.85, 1);
      sp.material.opacity = op * FX.dustK; sp.material.color.copy(dustCol); sp.material.rotation = rot; sp.visible = true; };
    // ---- notches: shake, pebbles, base dust
    NOTCHES.forEach(([t1, a0, a1, shk], ni) => {
      const age = T - t1; if (age < -0.01 || age > 8) return;
      if (age < 0.5) shakes.push({ age, dur: 0.4, amp: shk });
      for (const id of ['a', 'b']) { const ag = T - (t1 + (id === 'a' ? LEAD : 0)); if (ag < 0 || ag > 4.5) continue;
        const e = 1 - Math.pow(1 - clamp(ag / 2.0), 2);
        const sx = id === 'a' ? -1 : 1;   // the side of the street the king stands on
        for (let j = 0; j < hemPts.length; j++) { const [hx, , hz] = hemPts[j], hh = hash(j, ni * 9 + (id === 'a' ? 1 : 2));
          // front edge (hz > 0): puffs roll out toward the street; the train sides (hz < 0): out sideways from under the lifted train
          let px, pz; if (hz > 0) { px = sx * X0 - sx * (1.5 + 9 * e * (0.6 + 0.6 * hh)); pz = hx; } else { px = sx * (X0 - hz); pz = Math.sign(hx) * (26.5 + 7 * e * (0.5 + hh)); }
          const sz = (5 + 10 * e) * (0.75 + 0.5 * hh) * shk, op = 0.9 * clamp(ag / 0.08) * Math.pow(clamp(1 - ag / 4.5), 1.2);
          put(px, sz * 0.32 + 1.5 * e, pz, sz, op, hh * 6 + ag * 0.2); } } });
    // ---- the jolt: dust shaken off the robe front, mantle and arms at every hard stop (falls + spreads, 3.5 s)
    NOTCHES.forEach(([t1, a0, a1, shk], ni) => { for (const id of ['a', 'b']) { const ag = T - (t1 + (id === 'a' ? LEAD : 0)); if (ag < 0 || ag > 3.5) continue;
        const k = K[id], e = 1 - Math.pow(1 - clamp(ag / 1.6), 2);
        for (let j = 0; j < 30; j++) { const hh = hash(j, ni * 13 + (id === 'a' ? 3 : 4)), y = 6 + 54 * hash(j, 71), wdt = 25 - 9 * (y / 60);
          const P = k.m.localToWorld(_v2.set((hash(j, 72) * 2 - 1) * wdt, y, 4 + 5 * e)).sub(S0);
          const sz = (6 + 9 * e) * (0.7 + 0.6 * hh) * shk, op = 0.3 * clamp(ag / 0.1) * Math.pow(clamp(1 - ag / 3.5), 1.5);
          put(P.x, P.y - 3.0 * ag - 1.5 * ag * ag, P.z, sz, op, hh * 6 + ag * 0.3); } } });
    // ---- the BONK: the giant shake + a ring of dust bursting out of the contact (the y-z plane round the crowns)
    { const ag = T - keys.bonk; if (ag >= -0.01 && ag < 1.0) shakes.push({ age: ag, dur: 0.85, amp: 2.4 });
      if (ag >= 0 && ag < 7) { const Cn = v3(0, 56.3, 0), e = 1 - Math.pow(1 - clamp(ag / 2.6), 2.2);
        for (let j = 0; j < 56; j++) { const hh = hash(j, 777), ph = 2 * PI * hash(j, 774), ct = 2 * hash(j, 775) - 1, st = Math.sqrt(1 - ct * ct);
          const flat = 0.35;   // squashed along the kings' axis (x): the burst spreads mostly in the contact plane
          const rr = 2 + 26 * e * (0.7 + 0.5 * hh), dx = ct * flat, dy = st * Math.sin(ph), dz = st * Math.cos(ph);
          const sz = (6 + 15 * e) * (0.7 + 0.6 * hash(j, 778)), op = 0.85 * clamp(ag / 0.05) * Math.pow(clamp(1 - ag / 4.5), 1.6);   // review21: gone by 4.5 s (line 31 'Forehead' reads the crowns)
          put(Cn.x + dx * rr, Cn.y + dy * rr - 3 * e * e, Cn.z + dz * rr, sz, op, hh * 6); }
        for (let j = 0; j < 14; j++) { const hh = hash(j, 790), sz = (4 + 8 * e) * (0.7 + 0.6 * hh), op = 0.7 * clamp(ag / 0.05) * Math.pow(clamp(1 - ag / 1.8), 1.5);   // review21: the core puff clears the contact in 1.8 s
          put((hh - 0.5) * 10 * e, 56.3 + (hash(j, 791) - 0.5) * 8 - 10 * e * hash(j, 792), (hash(j, 793) - 0.5) * 12 * e, sz, op, hh * 6); } } }
    // ---- the constant trickle (until 'settled'; heavier during the fall)
    const trk = (o.trickle ?? 1) * FX.trickleK * (T < keys.dust0 ? 1 : clamp(1 - (T - keys.dust0) / Math.max(0.5, keys.settled + 0.8 - keys.dust0)));
    if (trk > 0.01) { const fallK = T > keys.fall0 && T < keys.bonk + 1.5 ? 2 : 1;
      for (const id of ['a', 'b']) { const k = K[id]; k.m.updateMatrixWorld(true);
        EMIT.forEach((e, ei) => { const P = k.m.localToWorld(_v.set(e[0], e[1], e[2])).sub(S0); const ph0 = hash(ei, id === 'a' ? 11 : 12);
          const nper = 5 * fallK, life = 4.2;
          for (let s = 0; s < nper; s++) { const ph = ((T / life + ph0 + s / nper) % 1 + 1) % 1, age = ph * life, hh = hash(ei * 31 + s, id === 'a' ? 5 : 6);
            const fall = 2.2 * age + 0.9 * age * age; if (P.y - fall < 0.5) continue;
            const sz = (0.9 + 2.6 * ph) * (0.7 + 0.6 * hh), op = 0.36 * trk * clamp(ph / 0.12) * Math.pow(1 - ph, 1.2);
            put(P.x + (hh - 0.5) * 2 + 0.6 * age * Math.sin(ei + s), P.y - fall, P.z + (hash(s, ei) - 0.5) * 2 + 0.4 * age, sz, op, hh * 6 + age * 0.3); } }); } }
    // ---- pebbles: the notch rain + a sparse constant trickle of chips (until the meet)
    if (FX.pebbleK > 0) for (const r of RAIN) { const t = T - r.t0; if (t < 0 || t > 7) continue; const P = rainPose(r, t); if (!P || np >= NPEB) continue;
      _v.set(P[0], P[1], P[2]); _q.setFromEuler(_e.set(P[3] * 7 + r.s, P[3] * 5, P[3] * 3)); _m.compose(_v, _q, _s.set(r.sz, r.sz, r.sz)); PEB.setMatrixAt(np++, _m); }
    if (T < keys.bonk && trk > 0.01) for (const id of ['a', 'b']) { const k = K[id];
      for (let j = 0; j < 10 && np < NPEB; j++) { const e = EMIT[(j * 3) % EMIT.length], life = 3.0, ph0 = hash(j, id === 'a' ? 21 : 22), ph = ((T / life + ph0) % 1 + 1) % 1, age = ph * life;
        const P = k.m.localToWorld(_v2.set(e[0], e[1] - 1, e[2] + 1)).sub(S0); const y = P.y - 0.5 * GRAV * age * age; if (y < 0.3) continue;
        _v.set(P.x + (ph0 - 0.5) * 3, y, P.z + (hash(j, 9) - 0.5) * 3); _q.setFromEuler(_e.set(age * 6, age * 4, j)); const sz = 0.18 + 0.18 * ph0; _m.compose(_v, _q, _s.set(sz, sz, sz)); PEB.setMatrixAt(np++, _m); } }
    for (let k = nd; k < DUST.length; k++) DUST[k].visible = false;
    PEB.count = np; PEB.visible = np > 0; PEB.instanceMatrix.needsUpdate = true;
    FX.shakeAmp = o.shake ?? 1; };
  const hideFX = () => { for (const sp of DUST) sp.visible = false; PEB.visible = false; FX.shakes = []; };

  // camera shake (committed in scene.onBeforeRender on the main camera; each frame restores the shot's own camera first)
  const base = { T: null, q: new THREE.Quaternion(), p: v3() };
  { const prev = E.scene.onBeforeRender; E.scene.onBeforeRender = (r, sc, cam, rt) => { if (prev) prev(r, sc, cam, rt);
      if (FX.stamp !== E.T) hideFX();
      if (cam !== E.camera) return;
      if (base.T !== E.T) { base.T = E.T; base.q.copy(cam.quaternion); base.p.copy(cam.position); } else { cam.quaternion.copy(base.q); cam.position.copy(base.p); }
      if (FX.stamp !== E.T || !FX.shakeK) return; let px = 0, py = 0;
      for (const s of FX.shakes) { if (s.age < 0 || s.age > s.dur) continue; const env = Math.pow(1 - s.age / s.dur, 2) * s.amp * FX.shakeK * (FX.shakeAmp ?? 1);
        px += env * 0.85 * Math.sin(s.age * 2 * PI * 13 + 0.7) * PI / 180; py += env * 0.55 * Math.sin(s.age * 2 * PI * 9 + 1.9) * PI / 180; }
      if (px || py) { cam.rotateX(px); cam.rotateY(py); cam.updateMatrixWorld(true); } }; }

  // ============================================================================================ THE FRAME
  const TIPR3 = K.a.nodes.TipR3;
  SET.leaners21 = (T = E.T, oo = {}) => {
    // 1. rest pose (reattach every detached piece, arms at rest)
    for (const id of ['a', 'b']) for (const n of ARMNODES(id)) restore(n);
    for (const pc of pieces) restore(pc.n);
    if (K.a.nodes.Jewel) restore(K.a.nodes.Jewel);
    // 2. the angles
    const thB = oo.th ?? oo.b ?? SET.kingAngle21(T, 'b'), thA = oo.th ?? oo.a ?? SET.kingAngle21(T, 'a');
    SET.kings21({ a: thA, b: thB });
    if (TIPR3) TIPR3.visible = false;
    // 3. the hand lacing (after the meet only)
    const kl = T <= keys.lace0 ? 0 : eio((T - keys.lace0) / (keys.lace1 - keys.lace0));
    if (kl > 0) for (const id of ['a', 'b']) for (const sd of ['L', 'R']) if (ARM[id][sd]) { setArm(id, sd, armAt(ARM[id][sd], kl), 1); laceHands(id, sd, kl); }
    for (const k of Object.values(K)) k.m.updateMatrixWorld(true);
    // 4. the pieces
    for (const pc of pieces) { const ps = piecePose(pc, T); if (!ps) continue; const n = pc.n;
      if (ps.jolt !== undefined) { n.quaternion.multiply(_q.setFromEuler(_e.set(pc.jolt[0] * ps.jolt, pc.jolt[1] * ps.jolt, pc.jolt[2] * ps.jolt))); continue; }
      if (ps.swing !== undefined) { n.quaternion.multiply(SWINGQ(ps.swing)); continue; }
      G.add(n); n.position.copy(ps.p); n.quaternion.copy(ps.q); n.visible = true; }
    // the swing set swap on the fingertip's landing
    if (SET.swing21 && SET.swingCrushed21) { const c = T >= keys.tipHit; SET.swing21.visible = !c; SET.swingCrushed21.visible = c; }
    for (const k of Object.values(K)) k.m.updateMatrixWorld(true);
    // 5. the poles (after the kings: the contacts follow the stone)
    poleFrame(T);
    SET.kings21({ a: thA, b: thB }); for (const k of Object.values(K)) k.m.updateMatrixWorld(true);
    // 6. FX
    FX.stamp = E.T; FX.T = T;
    if (oo.fx === false) hideFX(); else frameFX(T, oo);
    return { a: thA, b: thB }; };

  // ============================================================================================ THE LOCKED METER CAMERA
  const METER = { P: [0, 28, 105], L: [0, 44, 0], fov: 85 };
  if (o.meter) Object.assign(METER, o.meter);
  MAP.MeterP = mn(...METER.P); MAP.MeterL = mn(...METER.L);
  if (SET.S21 && SET.S21.L) SET.S21.L.meter = { P: METER.P.slice(), L: METER.L.slice(), fov: METER.fov };
  SET.meter21 = (oo = {}) => ({ tag: 'meter', P: MAP.MeterP.toArray(), L: MAP.MeterL.toArray(), fov: METER.fov, drift: { v: 0.004, mode: 'wander', push: 0 }, ...oo });
  // the crown gap (m) at T: the closest crown-gold distance proxy (front point to front point) for logs / the cue part
  SET.K21 = { keys, LEAD, NOTCHES, fx: FX, land: LAND, meter: METER, pieces, sched, LACE, solveLace,
    crownGap(T) { const ta = K.a.nodes.CrownTip, tb = K.b.nodes.CrownTip; SET.leaners21(T, { fx: false }); return ta.getWorldPosition(v3()).distanceTo(tb.getWorldPosition(v3())); },
    events: (() => { const ev = [];
      NOTCHES.forEach(([t1, a0, a1], n) => { ev.push({ t: t1, id: 'notch', king: 'b', n, from: a0, to: a1 }, { t: t1 + LEAD, id: 'notch', king: 'a', n, from: a0, to: a1 }, { t: t1 + 0.05, id: 'pebbles', n }); });
      for (const pc of pieces) { ev.push({ t: pc.tSnap, id: 'snap', piece: pc.name }, { t: pc.tHit, id: 'hit', piece: pc.name }); if (pc.hop) ev.push({ t: pc.tHit + pc.hop.t, id: 'hit', piece: pc.name + ':road' }); }
      for (const [k, t] of Object.entries(sched)) ev.push({ t, id: 'crack', key: k });
      ev.push({ t: keys.fall0, id: 'fall' }, { t: keys.bonk, id: 'bonk' }, { t: keys.settled, id: 'settled' }, { t: keys.lace0, t1: keys.lace1, id: 'grind' });
      return ev.sort((a, b) => a.t - b.t); })() };
  SET.leaners21(0, { fx: false });
  return SET.K21;
}
