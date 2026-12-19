// interact.js — two-person interactions for the R6 rigs of scene.js, as procedural pose-to-pose animation with
// spring timing and contact solving (hands land on the other body, positions are solved so the reach is exact).
//
// Every interaction is a pure function of time:   const r = IX.hug(A, B, posA, posB, t, opts)
//   A, B   characters (scene.js `CH[id]`; only `.sc` is read, so `{ sc }` works too)
//   posA/B world positions (THREE.Vector3, feet on the ground). Each interaction says which it keeps and which it solves.
//   t      seconds since the interaction's trigger (opts.at shifts it: dt = t - (opts.at || 0)); negative = before.
// It returns { a: plan, b: plan }. A plan is data:
//   { pos, ry,                          where to put the character (S(id, plan.pos, plan.ry, {..., ix: plan}))
//     bones: { Torso: { q, p?, w } ...}  absolute joint rotations (pose-to-pose targets) blended with weight w
//     add:   { Head: [x, y, z] ... }      extra rotations on top (Euler, the joint's parent frame, like scene.js rot())
//     ik:    [{ side, to, w }]           arm contacts, solved at pose time against the body's REAL current torso
//     mount: { ch, at, q }               ride another character's torso (piggyback, carried in arms)
//     face, lift, solved: {...} }
// applyIX(ch, B, plan) writes a plan into a pose buffer B inside scene.js pose() (see INTEGRATE.md).
//
// Rig facts (studs; scene units = studs * ch.sc): the root is at the feet, the Torso joint (the root joint: legs and
// arms are its children) is the torso centre at y 2.99; hips at (+-0.5, -1) torso-local, legs 2 long; shoulder joints at
// (+-1, 0.51), the arm swings about (+-1.3, 0.61) and the hand's grip is 1.37 from there. Front is local -Z, right +X,
// heading ry faces -Z (scene.js: face2(a, b) + PI). Joint conventions: Torso x < 0 leans forward, arm / leg x > 0
// swings forward, Head x > 0 looks up.
import * as THREE from 'three';

const PI = Math.PI;
const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
const lerp = (a, b, u) => a + (b - a) * u;
const ease = u => u * u * (3 - 2 * u);
const seg = (u, a, b) => clamp((u - a) / (b - a));
// the same damped spring as scene.js (0 -> 1, overshoot)
export function spr(x, f = 6, z = 0.45) {
  if (x <= 0) return 0; const w = 2 * PI * f, wd = w * Math.sqrt(1 - z * z);
  return 1 - Math.exp(-z * w * x) * (Math.cos(wd * x) + z * w / wd * Math.sin(wd * x));
}
// a spring that goes 0 -> 1 at t0 and back 1 -> 0 at t1
const sprIO = (t, t0, t1, f = 3, z = 0.6, f2 = 2.5) => spr(t - t0, f, z) * (1 - spr(t - t1, f2, 0.7));

export const R6 = {
  TC: 2.99,                       // torso centre above the feet
  HIP: [0.5, -1, 0], LEG: 2,      // hip joints (torso-local), leg length
  PIV: [1.3, 0.61, 0],            // arm swing pivot (torso-local, x mirrored for the left arm)
  S: [0.3, 0.1, 0],               // that pivot in arm-joint-local space (matches scene.js aim())
  H0: [0.2, -1.35, 0],            // the grip (palm) relative to the pivot with the arm hanging
  NECK: 1, HEAD: 1.5,             // neck joint / head centre above the torso centre
  CHEST: 0.35, HALF_D: 0.5, HALF_W: 1,
};
const REACH = Math.hypot(R6.H0[0], R6.H0[1]); // 1.365 studs
export const reachOf = A => REACH * A.sc;

// ---------- small vector / frame helpers ----------
const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z);
const _e = new THREE.Euler(), _y = V(0, 1, 0);
const qE = (x = 0, y = 0, z = 0) => new THREE.Quaternion().setFromEuler(_e.set(x, y, z));
const qY = a => new THREE.Quaternion().setFromAxisAngle(_y, a);
export const fwd = ry => V(-Math.sin(ry), 0, -Math.cos(ry));   // the way a character with heading ry faces
export const right = ry => V(Math.cos(ry), 0, -Math.sin(ry));  // its right hand side
export const heading = (from, to) => Math.atan2(to.x - from.x, to.z - from.z) + PI; // face `to` (= face2() + PI)
const flat = v => V(v.x, 0, v.z);

// A body model: where a torso-local point (studs) is in the world for a character placed at pos / ry with torso
// rotation tq about its centre (y = TC + dy studs). Used to compute contacts before anything is rendered.
export function body(A, pos, ry, tq = new THREE.Quaternion(), dy = 0) {
  const sc = A.sc, qr = qY(ry);
  const C = pos.clone().add(V(0, (R6.TC + dy) * sc, 0));
  const pt = (x, y, z) => V(x, y, z).applyQuaternion(tq).multiplyScalar(sc).applyQuaternion(qr).add(C);
  return {
    C, sc, pt, qWorld: qr.clone().multiply(tq),
    pivot: s => pt(s === 'L' ? -R6.PIV[0] : R6.PIV[0], R6.PIV[1], 0),
    // the end of a limb hanging from torso-local point j along direction q (limb joint rotation), d studs down it
    limb: (j, q, d) => { const p = V(0, -d, 0).applyQuaternion(q).add(V(...j)); return pt(p.x, p.y, p.z); },
    toLocal: w => w.clone().sub(C).applyQuaternion(qr.clone().invert()).divideScalar(sc).applyQuaternion(tq.clone().invert()),
  };
}

// straight-arm IK in a torso frame: joint rotation + position offset that put the grip on torso-local point tl
const _h0 = { R: V(R6.H0[0], R6.H0[1], 0).normalize(), L: V(-R6.H0[0], R6.H0[1], 0).normalize() };
export function armIK(side, tl, twist = 0) {
  const m = side === 'L' ? -1 : 1, piv = V(m * R6.PIV[0], R6.PIV[1], 0), S = V(m * R6.S[0], R6.S[1], 0);
  const d = tl.clone().sub(piv); const dist = d.length(); d.normalize();
  const q = new THREE.Quaternion().setFromUnitVectors(_h0[side], d);
  if (twist) q.multiply(new THREE.Quaternion().setFromAxisAngle(_h0[side], twist));
  return { q, p: S.clone().sub(S.clone().applyQuaternion(q)), err: dist - REACH };
}
// leg rotation that points a leg (hanging from its hip) along torso-local direction d
export function legAim(d) { return new THREE.Quaternion().setFromUnitVectors(V(0, -1, 0), d.clone().normalize()); }

// kneel / crouch: hips lowered to 2 - 1.1k studs, front leg planted ahead, back leg (the "knee") behind.
// lean = torso pitch (x < 0 forward). Returns bone targets and the root height change (studs).
export function kneel(k, lean = 0, front = 'L', w = 1) {
  const hh = 2 - 1.1 * clamp(k), phi = Math.acos(clamp(hh / 2, -1, 1));
  const back = front === 'L' ? 'R' : 'L';
  const bones = {
    Torso: { q: qE(lean, 0, 0), w },
    ['Leg' + front]: { q: qE(phi * 1.05 - lean, 0, front === 'L' ? -0.06 : 0.06), w },
    ['Leg' + back]: { q: qE(-phi * 0.95 - lean, 0, back === 'L' ? -0.04 : 0.04), w },
  };
  // torso centre height: hips are 1 stud below it, rotated by the lean
  const cy = hh + Math.cos(lean);
  return { bones, dy: cy - R6.TC, hipBack: Math.sin(-lean) };
}

// shift a character along unit direction n (horizontal) so that the grip of an arm whose pivot is at `piv` lands on
// `target` exactly (closed form). Returns the shift (scene units, + = along n) clamped to [lo, hi].
export function reachShift(piv, target, L, n, lo = -1, hi = 1) {
  const d = target.clone().sub(piv), dn = d.dot(n), dv = d.clone().sub(n.clone().multiplyScalar(dn));
  const r2 = L * L - dv.lengthSq(); if (r2 <= 0) return clamp(dn, lo, hi);
  const r = Math.sqrt(r2); // want (dn - s) = +-r: pick the smaller move
  const s1 = dn - r, s2 = dn + r; return clamp(Math.abs(s1) < Math.abs(s2) ? s1 : s2, lo, hi);
}
// where two straight arms (pivots P1, P2, reaches L1, L2) can both hold one point; prefers the lowest solution
export function meet(P1, L1, P2, L2, down = V(0, -1, 0)) {
  const c = P2.clone().sub(P1), D = c.length(); const u = c.clone().divideScalar(D || 1);
  if (D >= L1 + L2) return P1.clone().add(u.multiplyScalar(D * L1 / (L1 + L2)));
  const a = (D * D + L1 * L1 - L2 * L2) / (2 * D), r = Math.sqrt(Math.max(0, L1 * L1 - a * a));
  const perp = down.clone().sub(u.clone().multiplyScalar(down.dot(u))); if (perp.lengthSq() < 1e-8) perp.set(0, -1, 0); perp.normalize();
  return P1.clone().add(u.clone().multiplyScalar(a)).add(perp.multiplyScalar(r));
}

const plan = (pos, ry) => ({ pos: pos.clone(), ry, bones: {}, add: {}, ik: [] });
const addTo = (pl, k, x, y = 0, z = 0) => { const a = pl.add[k] || (pl.add[k] = [0, 0, 0]); a[0] += x; a[1] += y; a[2] += z; };
const setB = (pl, k, q, w = 1, p = null) => { pl.bones[k] = { q, w, p }; };
const merge = (pl, bones) => { for (const k in bones) pl.bones[k] = bones[k]; };

// =====================================================================================================================
// HOLD HANDS — side by side (walking or standing) or leading (B trails behind, arm forward).
//   A keeps posA. B keeps posB if given, else it is placed beside A at the solved spacing (o.ry = heading of the pair).
//   o: { at (hands join: the arms spring in over ~0.25 s; default -9 = already joined), release (hands let go),
//        ry (pair heading; default A faces along posA->posB's perpendicular), side ('R': B on A's right, default),
//        lead (studs*sc behind A for B, 0 = side by side), ph (stride phase in cycles, for the joined-hands swing),
//        swing (0.1), look (heads turn to each other 0..1) }
// A's right hand (or left with side 'L') holds B's other hand; only the holding arms are overridden, so the walk or
// idle clip keeps playing on everything else.
export function holdHands(A, B, posA, posB, t, o = {}) {
  const side = o.side || 'R', sA = side, sB = side === 'R' ? 'L' : 'R', m = side === 'R' ? 1 : -1;
  let ry = o.ry;
  if (ry === undefined) { if (posB) { const d = flat(posB.clone().sub(posA)).normalize().multiplyScalar(m); ry = Math.atan2(-d.z, d.x); } else ry = 0; }
  const sc = (A.sc + B.sc) / 2;
  let pB = posB;
  if (!pB) {
    const gap = (R6.PIV[0] * A.sc + R6.PIV[0] * B.sc) + 2 * REACH * sc * Math.sin(o.spread ?? 0.42);
    pB = posA.clone().add(right(ry).multiplyScalar(m * gap)).add(fwd(ry).multiplyScalar(-(o.lead || 0) * sc));
  }
  const ryB = o.ryB ?? ry;
  const a = plan(posA, ry), b = plan(pB, ryB);
  const bA = body(A, posA, ry), bB = body(B, pB, ryB);
  const PA = bA.pivot(sA), PB = bB.pivot(sB);
  const M = meet(PA, REACH * A.sc, PB, REACH * B.sc);
  // the joined hands swing gently with the stride, both arms together
  const ph = o.ph ?? t * 1.4, sw = (o.swing ?? 0.1) * sc * Math.sin(2 * PI * ph);
  M.add(fwd(ry).multiplyScalar(sw + 0.04 * sc));
  const at = o.at ?? -9, w = clamp(spr(t - at, 3.2, 0.62), 0, 1.06) * (o.release !== undefined ? 1 - ease(seg(t, o.release, o.release + 0.25)) : 1);
  if (w > 0) { a.ik.push({ side: sA, to: M.clone(), w }); b.ik.push({ side: sB, to: M.clone(), w }); }
  // the free hand of the leader / follower keeps its clip; a slight lean toward each other while joined
  addTo(a, 'Torso', 0, 0, -0.02 * m * w); addTo(b, 'Torso', 0, 0, 0.02 * m * w);
  if (o.look) { addTo(a, 'Head', 0, -0.35 * m * o.look * w, 0); addTo(b, 'Head', 0.05 * o.look, 0.35 * m * o.look * w, 0); }
  a.solved = b.solved = { hands: M };
  return { a, b };
}

// =====================================================================================================================
// HUG — A hugs B (and B hugs back unless o.mutual === false). B keeps posB; A steps in from posA to contact
// (the gap closes over the reach). Heights are handled: a much taller hugger kneels / bends, a small one hugs the
// waist / legs and looks up.   o: { at (the moment of contact, ~0.3 s after the arms start), mutual, sway (1),
//   squeeze (1), lift (0..1: A lifts B off the ground, legs dangle — catch-and-hug), release (time the hug ends) }
// Measured (v1 s111 "So I hugged him"): arms come up and wrap in ~0.3 s, the bodies overlap, then a held squeeze.
export function hug(A, B, posA, posB, t, o = {}) {
  const at = o.at ?? 0, dt = t - at, rel = o.release;
  const n = flat(posA.clone().sub(posB)); if (n.lengthSq() < 1e-6) n.set(0, 0, 1); n.normalize(); // from B toward A
  const ryB = heading(posB, posB.clone().add(n)), ryA = ryB + PI;
  const hA = (R6.TC + R6.PIV[1]) * A.sc, hB = (R6.TC + R6.PIV[1]) * B.sc, ratio = hA / hB;
  // close the gap: torso fronts meet (a little overlap reads tighter)
  const dContact = R6.HALF_D * (A.sc + B.sc) * 0.92;
  const gap0 = Math.max(0, posA.clone().sub(posB).length() - dContact);
  const k = clamp(spr(dt + 0.3, 2.4, 0.75), 0, 1) * (rel !== undefined ? 1 - ease(seg(t, rel, rel + 0.4)) : 1); // in from -0.3 s
  const wArm = clamp(spr(dt + 0.22, 3.0, 0.5), 0, 1.12) * (rel !== undefined ? 1 - ease(seg(t, rel - 0.05, rel + 0.3)) : 1);
  const lift = (o.lift || 0) * clamp(spr(dt - 0.05, 2.2, 0.55), 0, 1.1) * (rel !== undefined ? 1 - ease(seg(t, rel, rel + 0.4)) : 1);
  const pA = posB.clone().add(n.clone().multiplyScalar(dContact + gap0 * (1 - k)));
  const a = plan(pA, ryA), b = plan(posB, ryB);
  // who bends: a hugger more than 20% taller kneels down to the other's height; a much smaller one hugs low
  const tall = ratio > 1.2 ? clamp((ratio - 1.2) / 0.35) : 0, small = ratio < 0.83 ? clamp((0.83 - ratio) / 0.25) : 0;
  const tallB = small, smallB = tall; // the same, seen from B
  const sway = (o.sway ?? 1) * Math.sin(2 * PI * 0.55 * Math.max(0, dt)) * clamp(dt / 0.6);
  const sq = (o.squeeze ?? 1) * (spr(dt, 2.6, 0.38) - 1) * (dt > 0 ? 1 : 0); // the squeeze overshoots on contact
  const doSide = (pl, X, Y, me, other, myTall, mySmall, isA, wA) => {
    // torso: lean in, plus the shared sway; a tall one bends and kneels, a small one stands straight, chin up
    let lean = -0.1 * wA - 0.06 * sq + (isA && o.lift ? 0.16 * lift : 0);
    const kn = myTall * 0.75 * wA;
    lean -= myTall * 0.35 * wA;
    const K = kneel(kn, lean, isA ? 'L' : 'R', 1);
    if (kn > 0.01 || Math.abs(lean) > 0.001) {
      merge(pl, K.bones);
      pl.lift = V(0, K.dy * X.sc, 0).add(fwd(pl.ry).multiplyScalar(-K.hipBack * X.sc * 0.5));
    }
    addTo(pl, 'Torso', 0, 0.05 * sway * (isA ? 1 : -1), 0.035 * sway);
    // head: cheek beside the other's head (turn to the side), a small one looks up into the other's belly
    addTo(pl, 'Head', mySmall * 0.45 * wA - myTall * 0.2 * wA, (isA ? 0.55 : 0.55) * wA * (1 - mySmall * 0.6), 0.16 * wA + 0.03 * sway);
    return K;
  };
  const KA = doSide(a, A, ryA, 'A', B, tall, small, true, clamp(wArm));
  const mutual = o.mutual !== false;
  let KB = null;
  if (mutual) KB = doSide(b, B, ryB, 'B', A, tallB, smallB, false, clamp(wArm * clamp(spr(dt + 0.12, 3, 0.55)), 0, 1));
  if (lift > 0) { // B comes up into A's arms; legs dangle back, kicking a little
    b.lift = (b.lift || V()).add(V(0, lift * 0.55 * B.sc, 0)).add(n.clone().multiplyScalar(lift * 0.12 * B.sc));
    const kick = Math.sin(dt * 7) * 0.18 * lift;
    addTo(b, 'LegL', -0.35 * lift + kick, 0, 0); addTo(b, 'LegR', -0.2 * lift - kick, 0, 0);
  }
  // arm targets: behind the other's back, each hand past the spine on the far side (the arms cross slightly)
  const bodyOf = (X, pl, K) => body(X, pl.pos.clone().add(pl.lift || V()), pl.ry, K && pl.bones.Torso ? pl.bones.Torso.q : new THREE.Quaternion(), 0);
  const BA = bodyOf(A, a, KA), BB = bodyOf(B, b, KB);
  const hugTargets = (me, Mb, Ob, Oc, over) => {
    // height on the other's torso: over the shoulders (y 0.8), under the arms (0.2), or round the waist / hips (-0.7)
    const myPiv = Mb.pivot('R').y, oy = Ob.toLocal(V(0, myPiv, 0).add(V(Ob.C.x, 0, Ob.C.z))).y;
    const y = clamp(oy - 0.35, -1.4, over ? 0.95 : 0.35);
    const out = [];
    for (const s of ['R', 'L']) { // my right hand goes round the other's left side (their -x seen from them? their +x is my left)
      const xs = s === 'R' ? -1 : 1; // in the other's torso frame my right side is their left (-x)
      out.push({ side: s, to: Ob.pt(xs * 0.8, y + (s === 'R' ? 0.08 : -0.08), R6.HALF_D + 0.3) });
    }
    return out;
  };
  for (const h of hugTargets('A', BA, BB, B, ratio > 1.05)) a.ik.push({ ...h, w: clamp(wArm) });
  if (mutual) for (const h of hugTargets('B', BB, BA, A, ratio <= 1.05)) b.ik.push({ ...h, w: clamp(wArm * clamp(spr(dt + 0.12, 3, 0.55))) });
  // before contact the arms open wide (anticipation) as the hugger comes in
  const open = clamp((dt + 0.32) / 0.12) * (1 - clamp((dt + 0.12) / 0.14));
  if (open > 0) { addTo(a, 'ArmL', 0.5 * open, 0, -0.55 * open); addTo(a, 'ArmR', 0.5 * open, 0, 0.55 * open); }
  a.face = o.faceA; b.face = o.faceB;
  a.solved = b.solved = { contact: dContact, k };
  return { a, b };
}

// =====================================================================================================================
// CARRY — A carries B. mode 'back' (piggyback: rider's arms over A's shoulders, legs round A's waist, A's hands hook
// under the rider's knees) or 'arms' (cradled across A's forearms, one arm round A's neck).
// A keeps posA / o.ry (A can walk: pose A with walk() and pass the plan as ix — legs keep the walk clip).
// B is MOUNTED on A's torso: pose A first, then B (the rider follows A's real torso, bob and lean included).
//   o: { mode, ry, at (hop on: B jumps up from beside / behind over 0.45 s; default already up), bounce (1),
//        from (B's world pos before the hop, default behind A) }
export function carry(A, B, posA, t, o = {}) {
  const mode = o.mode || 'back', ry = o.ry ?? 0, at = o.at ?? -9, dt = t - at;
  const kS = B.sc / A.sc; // rider size in carrier studs
  const up = clamp(spr(dt, 2.4, 0.62), 0, 1.08); // hop on
  const a = plan(posA, ry), b = plan(posA, ry);
  const bob = Math.sin(t * 2 * PI * 1.5 + 0.6) * 0.03 * (o.bounce ?? 1); // the rider jiggles a little on the carrier
  let at3, qRel, riderLegs, aArms, bArms, aLean;
  if (mode === 'back') {
    aLean = -0.24 * up;
    // rider torso centre in carrier torso space (studs): behind the back, shoulders above the carrier's shoulders
    at3 = V(0.12, 0.98 - 0.61 * kS + bob, R6.HALF_D + R6.HALF_D * kS + 0.04);
    qRel = qE(-0.22 + bob * 0.5, 0.05, 0.03);
    // legs: forward and spread, wrapping round the carrier's waist
    riderLegs = { LegL: legAim(V(-0.75, -0.55, -1)), LegR: legAim(V(0.75, -0.55, -1)) };
    // rider's hands on the carrier's chest (carrier torso-local), over the shoulders
    bArms = [{ side: 'L', at: [-0.55, 0.55, -0.62] }, { side: 'R', at: [0.6, 0.35, -0.62] }];
    // the carrier's hands under the rider's knees: rider knee points in carrier torso space
    const knee = s => { const hip = V(s * R6.HIP[0], R6.HIP[1], 0), lq = riderLegs['Leg' + (s < 0 ? 'L' : 'R')];
      return V(0, -1.0, 0).applyQuaternion(lq).add(hip).applyQuaternion(qRel).multiplyScalar(kS).add(at3); };
    aArms = [{ side: 'L', self: knee(-1).add(V(-0.15, -0.1, 0)) }, { side: 'R', self: knee(1).add(V(0.15, -0.1, 0)) }];
  } else { // 'arms': cradled
    aLean = 0.1 * up;
    at3 = V(-0.25, 0.15 + bob, -1.35 - 0.2 * kS);
    // rider's frame: spine along the carrier's -x (head to his left), face up and toward him
    const upv = V(-1, 0.42, 0).normalize(), front = V(0.1, 0.75, 0.62).normalize();
    const rt = upv.clone().cross(front.clone().negate()).normalize(); // x = y cross z, z = back = -front
    const bk = rt.clone().cross(upv).normalize();
    qRel = new THREE.Quaternion().setFromRotationMatrix(new THREE.Matrix4().makeBasis(rt, upv, bk));
    const inv = qRel.clone().invert();
    const dangle = V(0.55, -0.85, 0.05).applyQuaternion(inv); // knees over his right arm, shins hanging
    riderLegs = { LegL: legAim(dangle.clone().add(V(-0.05, 0, 0))), LegR: legAim(dangle.clone().add(V(0.08, 0, 0.1))) };
    const P = l => V(...l).applyQuaternion(qRel).multiplyScalar(kS).add(at3);
    bArms = [{ side: 'L', at: [0.75, 1.0, 0.45] }, { side: 'R', self: [0.2, -0.6, -0.9] }]; // round his neck / on her belly
    aArms = [{ side: 'L', self: P([0, 0.55, 0.62]) }, { side: 'R', self: P([0, -1.3, 0.75]).add(V(0, -0.1, 0)) }];
  }
  // carrier: lean into the weight, legs counter the lean (the walk clip keeps them stepping)
  setB(a, 'Torso', qE(aLean, 0, 0), clamp(up * 1.2));
  addTo(a, 'LegL', -aLean * 0.85); addTo(a, 'LegR', -aLean * 0.85);
  addTo(a, 'Head', mode === 'arms' ? -0.35 * up : 0.12 * up, mode === 'arms' ? 0.15 * up : 0, 0);
  for (const h of aArms) a.ik.push({ side: h.side, self: h.self, w: clamp(up) });
  // rider: mounted; before / during the hop it moves from o.from along an arc
  b.mount = { ch: A, at: at3, q: qRel, w: up };
  if (up < 1) {
    const from = o.from || posA.clone().add(fwd(ry).multiplyScalar(-(mode === 'back' ? 0.9 : -0.9) * A.sc * 2));
    b.mount.from = from; b.mount.hop = up; // applyIX blends from standing there into the mount, with an arc
  }
  for (const k in riderLegs) setB(b, k, riderLegs[k], clamp(up * 1.1));
  for (const h of bArms) b.ik.push({ side: h.side, ...(h.at ? { other: A, at: V(...h.at) } : { self: V(...h.self) }), w: clamp(up) });
  addTo(b, 'Head', mode === 'back' ? -0.05 : 0.25, mode === 'back' ? 0.35 : -0.4, mode === 'back' ? 0.15 : 0);
  return { a, b };
}

// =====================================================================================================================
// PULL UP — A kneels at a ledge and pulls B (hanging below it by the hands) up and over, onto their feet.
//   posA: where A kneels (top of the ledge, A faces the drop along o.ry). The edge is o.edge ahead of A (studs * sc,
//   default 1.35) at posA's height; B hangs against the wall below it.
//   dt < 0: hanging (legs swing; o.struggle shakes the arms, "his arms were shaking").
//   0 .. 0.55 s: the pull (measured v1 s87 "He pulled me up": ~0.5-0.7 s); 0.55 .. 1.0 s: B on the knees, then up.
//   o: { at, ry, edge, struggle (0..1), oneHand }
export function pullUp(A, B, posA, t, o = {}) {
  const ry = o.ry ?? 0, at = o.at ?? 0, dt = t - at;
  const n = fwd(ry), sA = A.sc, sB = B.sc;
  const E = posA.clone().add(n.clone().multiplyScalar((o.edge ?? 1.35) * sA)); // the edge (top)
  const lat = R6.PIV[0] * (sA + sB) / 2; // the two grips sit this far either side of the centre line
  // master path of the joined hands (edge frame: along n out over the drop, up)
  const keys = [[-9, 0.12, -0.12], [0, 0.12, -0.12], [0.3, -0.25, 0.62], [0.55, -0.75, 0.95]];
  const kAt = (ks, x) => { let i = 0; while (i < ks.length - 2 && x > ks[i + 1][0]) i++; const [t0, ...p0] = ks[i], [t1, ...p1] = ks[i + 1];
    const u = t1 > t0 ? clamp((x - t0) / (t1 - t0)) : 1; const e = ease(u); return p0.map((v, j) => lerp(v, p1[j], e)); };
  // the pull itself springs: a fast heave with a small overshoot, not a constant-speed slide
  const tp = dt;
  const [gn, gy] = kAt(keys, Math.min(tp, 0.55));
  const struggle = (o.struggle || 0) * (dt < 0.1 ? 1 : 0);
  const shake = struggle * Math.sin(t * 38) * 0.025;
  const G = E.clone().add(n.clone().multiplyScalar(gn * sA)).add(V(0, (gy + shake) * sA, 0));
  const release = ease(seg(dt, 0.5, 0.72)); // hands let go once B is on the ledge
  // --- B: torso pitch and the distance from the wall; its height is solved so the arms hold G exactly ---
  const thB = dt < 0 ? 0.02 * Math.sin(t * 2.1) : kAt([[0, 0], [0.3, -0.55], [0.55, -0.75], [0.8, -0.35], [1.05, 0]], tp)[0];
  const bOff = kAt([[-9, 0.6], [0, 0.6], [0.3, 0.45], [0.55, -0.6], [1.05, -1.15]], tp)[0]; // centre along n (studs*sB)
  const ryB = ry + PI;
  const qB = qE(thB, 0, 0);
  let CB;
  if (dt < 0.55) { // hanging from the hands
    const pivMid = V(0, R6.PIV[1], 0).applyQuaternion(qB).multiplyScalar(sB).applyQuaternion(qY(ryB)); // pivot offset
    const latErr = lat - R6.PIV[0] * sB, L = REACH * sB;
    const Cxz = E.clone().add(n.clone().multiplyScalar(bOff * sB));
    const dh = flat(G.clone().sub(Cxz.clone().add(pivMid))).length();
    const vy = Math.sqrt(Math.max(0.0001, L * L - dh * dh - latErr * latErr));
    CB = V(Cxz.x, G.y - pivMid.y - vy, Cxz.z);
  }
  // after the pull B kneels on the ledge, then stands
  const kneelB = kAt([[0.3, 0], [0.55, 1], [0.75, 0.9], [1.05, 0]], tp)[0];
  const KB = kneel(dt < 0.3 ? 0 : kneelB, thB, 'L');
  const CBstand = E.clone().add(n.clone().multiplyScalar(bOff * sB)).add(V(0, (R6.TC + KB.dy) * sB, 0));
  if (!CB) CB = CBstand; else { const bl = ease(seg(tp, 0.42, 0.55)); CB.lerp(CBstand, bl); }
  const b = plan(V(CB.x, CB.y - R6.TC * sB, CB.z), ryB);
  merge(b, KB.bones);
  if (dt < 0.42) { // dangling legs (swing; scrabbling while pulled)
    const sw = dt < 0 ? Math.sin(t * 2.1) * 0.12 : Math.sin(dt * 22) * 0.35 * (1 - seg(dt, 0.3, 0.42));
    setB(b, 'LegL', qE(0.08 + sw - thB * 0.6, 0, -0.05)); setB(b, 'LegR', qE(0.02 - sw - thB * 0.6, 0, 0.05));
  }
  const gR = G.clone().add(right(ry).multiplyScalar(lat)), gL = G.clone().add(right(ry).multiplyScalar(-lat));
  // B's right hand is on A's left side (they face each other)
  const wHold = 1 - release;
  b.ik.push({ side: 'R', to: gL.clone(), w: wHold }, { side: 'L', to: gR.clone(), w: wHold });
  if (release > 0) { setB(b, 'ArmL', qE(0.25, 0, -0.12), release); setB(b, 'ArmR', qE(0.25, 0, 0.12), release); }
  addTo(b, 'Head', dt < 0.3 ? 0.35 : 0.1, 0, 0);
  // --- A: kneeling over the edge, then heaving back and standing; slides along n so the grip is exact ---
  const leanA = kAt([[-9, -0.95], [0, -0.95], [0.25, -0.25], [0.5, 0.18], [0.8, 0.05], [1.05, 0]], tp)[0] + struggle * Math.sin(t * 31) * 0.02;
  const knA = kAt([[-9, 1], [0, 1], [0.3, 0.55], [0.55, 0.15], [0.9, 0]], tp)[0];
  const KA = kneel(knA, leanA, 'L');
  const qA = KA.bones.Torso.q;
  const bA0 = body(A, posA, ry, qA, KA.dy);
  let shift = 0;
  if (release < 1) {
    const piv = bA0.pivot('R'), tgt = gR; shift = reachShift(piv, tgt, REACH * sA, n, -1.2 * sA * 2, 0.4 * sA * 2);
    shift *= 1 - release; if (dt < -0) shift = Math.min(shift, 0.3 * sA);
  }
  const a = plan(posA.clone().add(n.clone().multiplyScalar(shift)), ry);
  merge(a, KA.bones); a.lift = V(0, KA.dy * sA, 0);
  a.ik.push({ side: 'R', to: gR.clone(), w: wHold }, { side: 'L', to: gL.clone(), w: wHold });
  if (release > 0) { setB(a, 'ArmL', qE(0.15, 0, -0.1), release); setB(a, 'ArmR', qE(0.15, 0, 0.1), release); }
  addTo(a, 'Head', -0.45 * (1 - seg(tp, 0.2, 0.6)) + 0.1, 0, 0);
  a.face = o.faceA; b.face = o.faceB;
  a.solved = b.solved = { grip: G, edge: E, shift };
  return { a, b };
}

// =====================================================================================================================
// PUSH — A shoves B in the chest. B keeps posB until the hit; A is solved to the contact distance in front of B.
//   mode 'fly': B flies back o.dist (default 2.2 m of scene units * sc / 0.38) in o.dur (0.5 s, v1 s113), flipping
//   backward to land on the back (o.land 'lie') or a sit ('sit'); mode 'stumble': B staggers back ~0.9 units over
//   0.6 s, arms windmilling, and recovers.  o: { at (hand contact), mode, dist, dur, land, height }
export function push(A, B, posA, posB, t, o = {}) {
  const at = o.at ?? 0, dt = t - at, mode = o.mode || 'fly';
  const n = flat(posA.clone().sub(posB)); if (n.lengthSq() < 1e-6) n.set(0, 0, 1); n.normalize(); // B -> A
  const ryB = heading(posB, posB.clone().add(n)), ryA = ryB + PI, sA = A.sc, sB = B.sc;
  // --- A: wind-up (0.18 s), thrust (0.1 s), follow-through, relax ---
  const wind = ease(seg(dt, -0.24, -0.06)) * (1 - ease(seg(dt, -0.06, 0)));
  const thrust = clamp(spr(dt + 0.05, 5, 0.5), 0, 1.15), relax = ease(seg(dt, 0.55, 0.95));
  const armX = lerp(0.2, 1.52, thrust) * (1 - relax) + 0.05 * relax - 0.35 * wind;
  const leanA = (0.07 * wind - 0.3 * thrust) * (1 - relax * 0.8);
  // contact distance: arms horizontal, the grips on B's chest front
  const reachH = REACH * Math.sin(1.52) + R6.PIV[1] * 0, dC = (reachH + 0.5 * Math.sin(0.3)) * sA + R6.HALF_D * sB - 0.02;
  const step = 0.18 * sA * 2 * clamp(spr(dt + 0.08, 3, 0.7), 0, 1.1); // the step into the shove
  const pAc = posB.clone().add(n.clone().multiplyScalar(dC + 0.18 * sA * 2)); // where A stands before the step
  const solveIn = ease(seg(dt, -0.7, -0.25));
  const pA = posA.clone().lerp(pAc, o.solve === false ? 0 : solveIn).sub(n.clone().multiplyScalar(step));
  const a = plan(pA, ryA);
  setB(a, 'Torso', qE(leanA, 0, 0), 1);
  setB(a, 'ArmL', qE(armX, 0, -0.04), 1); setB(a, 'ArmR', qE(armX, 0, 0.04), 1);
  addTo(a, 'LegL', -leanA * 0.7 + 0.25 * thrust * (1 - relax)); addTo(a, 'LegR', -leanA * 0.7 - 0.2 * thrust * (1 - relax));
  addTo(a, 'Head', 0.1 * thrust, 0, 0);
  // --- B ---
  const b = plan(posB, ryB);
  if (dt > 0) {
    const back = n.clone().negate();
    if (mode === 'fly') {
      const dur = o.dur ?? 0.5, dist = (o.dist ?? 2.2) * sB / 0.38, s = clamp(dt / dur), land = o.land || 'lie';
      // ballistic: horizontal ~constant speed (a quick start), a parabola up and down
      const hs = 1 - Math.pow(1 - s, 1.6), hgt = (o.height ?? 0.55) * sB / 0.38 * 4 * s * (1 - s);
      const endTh = land === 'lie' ? PI / 2 : 0.35, th = endTh * Math.pow(s, 0.8) * (1 + 0.12 * Math.sin(PI * s));
      const yEnd = land === 'lie' ? R6.HALF_D * sB + 0.02 : (R6.TC - 1.25) * sB;
      // landing bounce after s = 1
      const bnc = dt > dur ? Math.exp(-(dt - dur) * 9) * Math.sin((dt - dur) * 24) * 0.05 * sB / 0.38 : 0;
      const C = posB.clone().add(back.clone().multiplyScalar(dist * hs)).add(V(0, lerp(R6.TC * sB, yEnd, ease(s)) + hgt + Math.abs(bnc), 0));
      b.pos = V(C.x, C.y - R6.TC * sB, C.z);
      setB(b, 'Torso', qE(th, 0, 0.08 * Math.sin(PI * s)), 1);
      const fl = clamp(spr(dt, 4, 0.45), 0, 1.2), wob = Math.sin(dt * 18) * 0.15 * (1 - s);
      // arms flung forward and up (toward the pusher), legs kicked up, head whipping forward
      const land2 = ease(seg(dt, dur, dur + 0.35));
      setB(b, 'ArmL', qE(lerp(0, 2.2, fl) * (1 - land2) + 0.3 * land2 + wob, 0, -0.55 * fl * (1 - land2) - 0.2), 1);
      setB(b, 'ArmR', qE(lerp(0, 2.0, fl) * (1 - land2) + 0.3 * land2 - wob, 0, 0.6 * fl * (1 - land2) + 0.2), 1);
      if (land === 'sit') { setB(b, 'LegL', qE(1.45 * ease(s) - th, 0, -0.08)); setB(b, 'LegR', qE(1.35 * ease(s) - th, 0, 0.08)); }
      else { setB(b, 'LegL', qE(0.75 * fl * (1 - land2) + 0.05 + wob, 0, -0.06)); setB(b, 'LegR', qE(0.5 * fl * (1 - land2) + 0.05 - wob, 0, 0.06)); }
      addTo(b, 'Head', -0.45 * fl * (1 - land2) + 0.15 * land2, 0, 0);
      b.solved = { s, landed: dt > dur };
    } else { // stumble
      const dur = 0.65, s = clamp(dt / dur), dist = (o.dist ?? 0.9) * sB / 0.38;
      const hs = 1 - Math.pow(1 - s, 2.2);
      b.pos = posB.clone().add(back.clone().multiplyScalar(dist * hs));
      const lean = 0.42 * (1 - spr(dt, 1.8, 0.45)) * (dt < 0.02 ? dt / 0.02 : 1); // knocked back, springs past upright, settles
      const stepPh = hs * 3 * PI, st = Math.sin(stepPh) * 0.55 * (1 - s);
      setB(b, 'Torso', qE(lean, 0, 0.06 * Math.sin(stepPh)), 1);
      setB(b, 'LegL', qE(-lean - st, 0, -0.05), 1); setB(b, 'LegR', qE(-lean + st, 0, 0.05), 1);
      const wm = 1 - s, wa = dt * 14;
      setB(b, 'ArmL', qE(0.6 * wm + 0.9 * Math.sin(wa) * wm, 0, -(0.3 + 1.1 * wm)), 1);
      setB(b, 'ArmR', qE(0.6 * wm + 0.9 * Math.sin(wa + 2) * wm, 0, 0.3 + 1.1 * wm), 1);
      b.pos.y += Math.abs(Math.sin(stepPh)) * 0.04 * sB / 0.38 * (1 - s);
      addTo(b, 'Head', -0.3 * lean, 0, 0);
    }
  } else if (dt > -0.25) addTo(b, 'Head', 0.06, 0, 0);
  a.face = o.faceA; b.face = o.faceB ?? (dt > 0 ? 'shock' : undefined);
  a.solved = { ...(a.solved || {}), contact: dC };
  return { a, b };
}

// =====================================================================================================================
// GRAB ARM — A's hand shoots out and closes on B's forearm (0.2 s, v1 s108 "he grabbed my arm"); B's arm is tugged
// toward A, B's head and chest turn to A. Both keep their positions except A, who steps in if B is out of reach.
//   o: { at, hand ('R'|'L'; default the one nearer B), arm (B's arm, default the one nearer A), tug (0..1), release,
//        pull (0..1: A then pulls B a step toward himself) }
export function grabArm(A, B, posA, posB, t, o = {}) {
  const at = o.at ?? 0, dt = t - at, sA = A.sc, sB = B.sc;
  const ryA = o.ryA ?? heading(posA, posB), ryB = o.ryB ?? heading(posB, posA);
  const rA = right(ryA), toB = flat(posB.clone().sub(posA)).normalize();
  const hand = o.hand || (rA.dot(toB) >= 0 ? 'R' : 'L');
  const rB = right(ryB), toA = toB.clone().negate();
  const arm = o.arm || (rB.dot(toA) >= 0 ? 'R' : 'L');
  const w = clamp(spr(dt, 3.6, 0.55), 0, 1.1) * (o.release !== undefined ? 1 - ease(seg(t, o.release, o.release + 0.25)) : 1);
  const tug = (o.tug ?? 0.6) * clamp(spr(dt - 0.12, 3, 0.5), 0, 1.15) * (o.release !== undefined ? 1 - ease(seg(t, o.release, o.release + 0.3)) : 1);
  const pull = (o.pull || 0) * clamp(spr(dt - 0.3, 2.2, 0.7), 0, 1.05);
  const pB = posB.clone().add(toA.clone().multiplyScalar(pull * 0.35 * sB * 2));
  const b = plan(pB, ryB);
  // B's grabbed arm: swung out toward A; its wrist is where A's hand goes
  const bB = body(B, pB, ryB, qE(0, 0, 0));
  const piv = bB.pivot(arm);
  const dir = V(0, -1, 0).lerp(toA.clone().add(V(0, -0.25, 0)).normalize(), 0.25 + 0.45 * tug).normalize();
  const W = piv.clone().add(dir.multiplyScalar(REACH * sB * 0.82));
  b.ik.push({ side: arm, to: W.clone(), w: clamp(tug * 1.4) });
  const turn = Math.atan2(toA.dot(rB), toA.dot(fwd(ryB))); // angle to A in B's frame (+ = A on B's right)
  addTo(b, 'Torso', -0.04 * tug, -0.25 * turn * clamp(tug) * 0.5, 0);
  addTo(b, 'Head', 0.05 * tug, -clamp(turn, -1.2, 1.2) * 0.6 * clamp(spr(dt - 0.05, 4, 0.5)), 0);
  // A: steps in if needed so the hand lands exactly; leans into the grab
  const bA = body(A, posA, ryA, qE(-0.08 * w, 0, 0));
  const shift = reachShift(bA.pivot(hand), W, REACH * sA, toB, -0.6 * sA * 2, 0.9 * sA * 2) * clamp(spr(dt + 0.05, 3, 0.7), 0, 1) - pull * 0.25 * sA * 2;
  const a = plan(posA.clone().add(toB.clone().multiplyScalar(Math.max(shift, -0.6))), ryA);
  setB(a, 'Torso', qE(-0.08 * w + 0.12 * pull, 0, 0), clamp(w));
  a.ik.push({ side: hand, to: W.clone(), w: clamp(w) });
  addTo(a, 'LegL', 0.06 * w); addTo(a, 'LegR', 0.06 * w);
  a.face = o.faceA; b.face = o.faceB;
  a.solved = b.solved = { wrist: W, hand, arm };
  return { a, b };
}

// =====================================================================================================================
// a single reach, for anything else (take a statue's hand, a hand on a shoulder): one arm of a character onto a world
// point, or onto another character's torso-local point (studs) when `to` is { ch, at: [x, y, z] } (that character
// must already be posed this frame). Merge it into any plan: plan.ik.push(reach('R', target, w)).
export function reach(side, to, w = 1) { return to && to.ch ? { side, other: to.ch, at: V(...to.at), w } : { side, to, w }; }

// =====================================================================================================================
// apply a plan to a character inside scene.js pose(): after the base / acting layers and arm actions, before the pose
// is written. ch = CH[id], B = ch.B (the pose buffer: { q, p } per joint). Mutates B and ch.g.position.
const _qa = new THREE.Quaternion(), _qb = new THREE.Quaternion(), _va = V(), _m = new THREE.Matrix4();
export function applyIX(ch, B, r) {
  if (!r) return;
  const g = ch.g, sc = ch.sc;
  if (r.mount) { // ride another character's torso (it must be posed already this frame)
    const M = r.mount, C = M.ch; C.g.updateMatrixWorld(true);
    const T = C.P.Torso; const tw = T.getWorldPosition(V()), tq = T.getWorldQuaternion(new THREE.Quaternion());
    const csc = C.sc; // carrier torso-local studs -> world
    const ctr = M.at.clone().multiplyScalar(csc).applyQuaternion(tq).add(tw);
    const qWorld = tq.clone().multiply(M.q); // rider torso orientation in the world
    let qLocal = qY(g.rotation.y).invert().multiply(qWorld);
    if (M.hop !== undefined && M.hop < 1) { // jump up from M.from on an arc
      const h = clamp(M.hop), st = M.from.clone().add(V(0, R6.TC * sc, 0)), arc = Math.sin(PI * h) * 0.5 * sc * 2;
      ctr.copy(st.lerp(ctr, h)).add(V(0, arc, 0)); qLocal = new THREE.Quaternion().slerp(qLocal, h);
    }
    const tp = ch.base.Torso; // torso centre in g-local studs
    g.position.copy(ctr).sub(V(0, tp.y * sc, 0));
    B.Torso.q.copy(qLocal); B.Torso.p.set(0, 0, 0);
  }
  if (r.lift) g.position.add(r.lift);
  for (const k in r.bones) {
    const o = r.bones[k]; if (!o || !B[k]) continue; const w = Math.min(1, o.w ?? 1); if (w <= 0) continue;
    B[k].q.slerp(o.q, w); if (o.p) B[k].p.lerp(o.p, w); else B[k].p.multiplyScalar(1 - w);
  }
  for (const k in r.add) { const a = r.add[k]; if (B[k] && (a[0] || a[1] || a[2])) B[k].q.premultiply(qE(a[0], a[1], a[2])); }
  if (r.ik && r.ik.length) {
    g.updateMatrixWorld(true);
    const tq = B.Torso.q, tc = ch.base.Torso.clone().add(B.Torso.p); // torso centre, g-local studs
    const gInv = _qa.copy(qY(g.rotation.y)).invert();
    for (const h of r.ik) {
      const w = Math.min(1, h.w ?? 1); if (w <= 0) continue;
      let tl;
      if (h.self) tl = h.self.isVector3 ? h.self.clone() : V(...h.self);
      else {
        let tw = h.to;
        if (h.other) { const O = h.other; O.g.updateMatrixWorld(true); tw = h.at.clone().applyMatrix4(O.P.Torso.matrixWorld); }
        if (!tw) continue;
        tl = tw.clone().sub(g.position).applyQuaternion(gInv).divideScalar(sc).sub(tc).applyQuaternion(_qb.copy(tq).invert());
      }
      const s = armIK(h.side, tl, h.twist || 0), J = B['Arm' + h.side];
      J.q.slerp(s.q, w); J.p.lerp(s.p, w);
    }
  }
  if (r.face && ch.setFace) ch.setFace(r.face);
}

// convenience for shot code: pose both sides of an interaction (scene.js S() is passed in; A first, then B)
//   IX.both(S, 'dan', 'mia', IX.hug(CH.dan, CH.mia, pd, pm, t, {...}), { t, ...extraPoseOptsA }, { t, ...extraB })
export function both(S, idA, idB, r, pa = {}, pb = {}) {
  const a = S(idA, r.a.pos, r.a.ry, { ...pa, ix: r.a });
  const b = S(idB, r.b.pos, r.b.ry, { ...pb, ix: r.b });
  return [a, b];
}
export const IX = { hug, carry, pullUp, push, grabArm, holdHands, reach, applyIX, both, kneel, armIK, legAim, body, meet, reachShift, fwd, right, heading, spr, R6 };
export default IX;
