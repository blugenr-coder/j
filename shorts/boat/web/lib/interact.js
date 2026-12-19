// interact.js — two-person interactions for the R6 rigs of scene.js, as pose-to-pose animation with TWEEN timing (FIX_PLAN
// B4/B8: every change lands in 2-9 frames, then holds dead still; no springs, no sway, no overshoot) and contact solving
// (hands land ON the other body's surface, never inside it; positions are solved so the reach is exact).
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
// Roblox-style tween (as moves.js tw): 0 before t0, eased 0 -> 1 over d, then held at exactly 1
const EASE = { linear: u => u, quadOut: u => 1 - (1 - u) * (1 - u), quadIn: u => u * u, sineInOut: u => 0.5 - 0.5 * Math.cos(PI * u) };
export function tw(t, t0 = 0, d = 0.2, style = 'quadOut') { if (t <= t0) return 0; if (d <= 0 || t >= t0 + d) return 1; return (EASE[style] || EASE.quadOut)((t - t0) / d); }
const twIO = (t, t0, t1, d = 0.2, d2 = d) => tw(t, t0, d) * (t1 === undefined ? 1 : 1 - tw(t, t1, d2));
// the old damped spring (kept for story code that still imports IX.spr; no interaction uses it)
export function spr(x, f = 6, z = 0.45) {
  if (x <= 0) return 0; const w = 2 * PI * f, wd = w * Math.sqrt(1 - z * z);
  return 1 - Math.exp(-z * w * x) * (Math.cos(wd * x) + z * w / wd * Math.sin(wd * x));
}
// a spring that goes 0 -> 1 at t0 and back 1 -> 0 at t1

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
  k = clamp(k); const hh = 2 - 1.15 * k; // hip height (studs)
  const back = front === 'L' ? 'R' : 'L', fz = front === 'L' ? -1 : 1;
  const bones = {
    Torso: { q: qE(lean, 0, 0), w },
    ['Leg' + front]: { q: qE(1.4 * k - lean, 0, fz * 0.06 * k), w },   // the raised knee
    ['Leg' + back]: { q: qE(-1.2 * k - lean, 0, -fz * 0.05 * k), w },  // the shin along the ground
  };
  const cy = hh + Math.cos(lean); // torso centre: hips are 1 stud below it, rotated by the lean
  return { bones, dy: cy - R6.TC, hipBack: Math.sin(-lean) };
}
// shift a character along unit direction n (horizontal) so that the grip of an arm whose pivot is at `piv` lands on
// `target` exactly, the target staying ahead along n (closed form). Returns the shift (scene units, + = along n) clamped to [lo, hi].
export function reachShift(piv, target, L, n, lo = -1, hi = 1) {
  const d = target.clone().sub(piv), dn = d.dot(n), dv = d.clone().sub(n.clone().multiplyScalar(dn));
  const r2 = L * L - dv.lengthSq(); if (r2 <= 0) return clamp(dn, lo, hi);
  return clamp(dn - Math.sqrt(r2), lo, hi); // the solution with the target ahead along n (arms reaching forward)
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
  const ph = o.ph ?? t * 1.4, sw = (o.swing ?? 0) * sc * Math.sin(2 * PI * ph); // no swing by default (one layer at a time)
  M.add(fwd(ry).multiplyScalar(sw + 0.04 * sc));
  const at = o.at ?? -9, w = twIO(t, at, o.release, 0.25, 0.25);
  if (w > 0) { a.ik.push({ side: sA, to: M.clone(), w }); b.ik.push({ side: sB, to: M.clone(), w }); }
  // the free hand of the leader / follower keeps its clip; a slight lean toward each other while joined
  addTo(a, 'Torso', 0, 0, -0.02 * m * w); addTo(b, 'Torso', 0, 0, 0.02 * m * w);
  if (o.look) { addTo(a, 'Head', 0, -0.35 * m * o.look * w, 0); addTo(b, 'Head', 0.05 * o.look, 0.35 * m * o.look * w, 0); }
  a.solved = b.solved = { hands: M };
  return { a, b };
}

// =====================================================================================================================
// HUG — A hugs B (and B hugs back unless o.mutual === false). B keeps posB; A steps in from posA to contact.
// Measured (ref v1 130.8 s "So I hugged him"): the approach takes 0.25 s (a tween), the hugger's arms go straight forward at
// shoulder height, past the other's sides, the bodies overlap a little, and then the hug HOLDS with zero body motion (the
// camera does the moving). Hands sit just outside the other's torso (beside its back), never inside it.
// Heights: a hugger more than 12% taller kneels / bends to the other's height (Mom and Mia); a much smaller one hugs low.
//   o: { at (the moment of contact; the approach starts 0.25 s before), mutual, lift (0..1: A lifts B off the ground),
//        release (time the hug ends), zone / zoneB ('neck' | 'chest' | 'waist' | 'legs'), kneel (true / false: force A's kneel),
//        headA / headB (1: the cheek turns to its own left; -1: to the right), approach (0.25) }
// (o.sway and o.squeeze are ignored now: the hold is dead still.)
export function hug(A, B, posA, posB, t, o = {}) {
  const at = o.at ?? 0, dt = t - at, rel = o.release, ap = o.approach ?? 0.25;
  const n = flat(posA.clone().sub(posB)); if (n.lengthSq() < 1e-6) n.set(0, 0, 1); n.normalize(); // from B toward A
  const ryB = heading(posB, posB.clone().add(n)), ryA = ryB + PI;
  const hA = (R6.TC + R6.PIV[1]) * A.sc, hB = (R6.TC + R6.PIV[1]) * B.sc, ratio = hA / hB;
  // close the gap: torso fronts meet (a little overlap reads tighter, as in the ref)
  const dContact = R6.HALF_D * (A.sc + B.sc) * 0.92;
  const gap0 = Math.max(0, posA.clone().sub(posB).length() - dContact);
  const out = rel !== undefined ? 1 - tw(t, rel, 0.2) : 1;
  const k = tw(dt, -ap, ap, 'quadOut') * out;                    // the approach
  const wArm = tw(dt, -ap, ap * 0.8, 'quadOut') * out;           // the arms come up with it and are there on contact
  const lift = (o.lift || 0) * tw(dt, 0, 0.2, 'quadOut') * out;
  const pA = posB.clone().add(n.clone().multiplyScalar(dContact + gap0 * (1 - k)));
  const a = plan(pA, ryA), b = plan(posB, ryB);
  a.verb = b.verb = 'hug';
  const tall = o.kneel === true ? 1 : o.kneel === false ? 0 : ratio > 1.12 ? clamp((ratio - 1.12) / 0.25) : 0;
  const small = ratio < 0.83 ? clamp((0.83 - ratio) / 0.25) : 0;
  const tallB = small, smallB = tall; // the same, seen from B
  const doSide = (pl, X, me, myTall, mySmall, isA, wA) => {
    // torso: a small lean in; a tall one kneels and bends, a small one stands straight, chin up
    let lean = -0.08 * wA + (isA && o.lift ? 0.16 * lift : 0);
    const kn = myTall * 0.8 * wA; lean -= myTall * 0.3 * wA;
    const K = kneel(kn, lean, isA ? 'L' : 'R', 1);
    if (kn > 0.01 || Math.abs(lean) > 0.001) {
      merge(pl, K.bones);
      pl.lift = V(0, K.dy * X.sc, 0).add(fwd(pl.ry).multiplyScalar(-K.hipBack * X.sc * 0.5));
    }
    addTo(pl, 'Torso', 0, 0, 0.06 * wA); // each leans to its own left: heads side by side
    // head: the cheek beside the other's head; a small one looks up; a tall one keeps the face up so it reads to camera
    addTo(pl, 'Head', mySmall * 0.4 * wA + myTall * 0.25 * wA, clamp((isA ? 0.4 * (o.headA ?? 1) : 0.4 * (o.headB ?? 1)) * wA * (1 - mySmall * 0.6), -0.45, 0.45), 0.14 * wA);
    return K;
  };
  const KA = doSide(a, A, 'A', tall, small, true, wArm);
  const mutual = o.mutual !== false;
  const wB = mutual ? tw(dt, -ap * 0.5, ap * 0.8, 'quadOut') * out : 0;
  const KB = mutual ? doSide(b, B, 'B', tallB, smallB, false, wB) : null;
  if (lift > 0) { // B comes up into A's arms, legs hang back (held still)
    b.lift = (b.lift || V()).add(V(0, lift * 0.55 * B.sc, 0)).add(n.clone().multiplyScalar(lift * 0.12 * B.sc));
    addTo(b, 'LegL', -0.35 * lift, 0, 0); addTo(b, 'LegR', -0.2 * lift, 0, 0);
  }
  // arm targets: straight-ish forward at the hugger's shoulder height (clamped onto the other's torso height), each hand just
  // OUTSIDE the other's torso side, level with its back (B8: the IK target is kept out of the other's body box)
  const bodyOf = (X, pl, K) => body(X, pl.pos.clone().add(pl.lift || V()), pl.ry, K && pl.bones.Torso ? pl.bones.Torso.q : new THREE.Quaternion(), 0);
  const BA = bodyOf(A, a, KA), BB = bodyOf(B, b, KB);
  const ARM_HW = 0.5, MARGIN = 0.08; // half an arm's width + a gap (studs of the other)
  const hugTargets = (me, Mb, Ob, over, Xme, Xo) => {
    const myPiv = Mb.pivot('R').y, oy = Ob.toLocal(V(0, myPiv, 0).add(V(Ob.C.x, 0, Ob.C.z))).y;
    const Z = { neck: 0.95, chest: 0.35, waist: -0.6, legs: -1.6 };
    const zn = me === 'A' ? o.zone : o.zoneB;
    const y = zn ? Z[zn] : (over ? clamp(oy - 0.1, -1.4, 0.9) : clamp(oy - 0.35, -1.4, 0.35));
    const halfW = R6.HALF_W + ARM_HW * Xme.sc / Xo.sc + MARGIN; // the hand's centre just outside the other's side
    // a rigid R6 arm cannot wrap: shoulders wider than the other's body reach round to its back; narrower ones (a child hugging
    // an adult) hold its sides near the front, so the straight arm does not cut through the other's front corner
    const sh = 1.5 * Xme.sc / Xo.sc, zt = sh >= halfW - 0.05 ? R6.HALF_D * 0.55 : -R6.HALF_D * 0.45;
    const res = [];
    for (const s of ['R', 'L']) { const xs = s === 'R' ? -1 : 1; // my right side is the other's left (-x in its frame)
      res.push({ side: s, to: Ob.pt(xs * halfW, y, zt) }); }
    return res;
  };
  for (const h of hugTargets('A', BA, BB, ratio > 0.95, A, B)) a.ik.push({ ...h, w: wArm });
  if (mutual) for (const h of hugTargets('B', BB, BA, ratio <= 0.95, B, A)) b.ik.push({ ...h, w: wB });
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
  const up = tw(dt, 0, 0.45, 'quadOut'); // hop on
  const a = plan(posA, ry), b = plan(posA, ry);
  const bob = Math.sin(t * 2 * PI * 1.5 + 0.6) * 0.03 * (o.bounce ?? 0); // (o.bounce: an opt-in jiggle; off by default)
  let at3, qRel, riderLegs, aArms, bArms, aLean;
  if (mode === 'back') {
    aLean = -0.24 * up;
    // rider torso centre in carrier torso space (studs): behind the back, shoulders above the carrier's shoulders
    at3 = V(0.42, 0.98 - 0.61 * kS + bob, R6.HALF_D + R6.HALF_D * kS + 0.04);
    qRel = qE(-0.22 + bob * 0.5, 0.08, -0.1);
    // legs: forward and spread, wrapping round the carrier's waist
    riderLegs = { LegL: legAim(V(-0.75, -0.55, -1)), LegR: legAim(V(0.75, -0.55, -1)) };
    // rider's hands on the carrier's chest (carrier torso-local), over the shoulders
    bArms = [{ side: 'L', at: [-0.85, 0.1, -0.62] }, { side: 'R', at: [0.9, -0.05, -0.62] }];
    // the carrier's hands under the rider's knees: rider knee points in carrier torso space
    const knee = s => { const hip = V(s * R6.HIP[0], R6.HIP[1], 0), lq = riderLegs['Leg' + (s < 0 ? 'L' : 'R')];
      return V(0, -1.0, 0).applyQuaternion(lq).add(hip).applyQuaternion(qRel).multiplyScalar(kS).add(at3); };
    aArms = [{ side: 'L', self: knee(-1).add(V(-0.15, -0.1, 0)) }, { side: 'R', self: knee(1).add(V(0.15, -0.1, 0)) }];
  } else { // 'arms': cradled
    aLean = 0.1 * up;
    at3 = V(-0.1, -0.3 + 0.5 * kS + bob, -1.2 - 0.1 * kS);
    // rider's frame: spine along the carrier's -x (head to his left), face up and toward him
    const upv = V(-1, 0.18, 0).normalize(), front = V(0.05, 0.92, 0.38).normalize();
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
  const n = fwd(ry), sA = A.sc, sB = B.sc, ryB = ry + PI, up = V(0, 1, 0);
  const E = posA.clone().add(n.clone().multiplyScalar((o.edge ?? 1.35) * sA)); // the edge (top)
  const lat = R6.PIV[0] * (sA + sB) / 2; // the two grips sit this far either side of the centre line
  const K = (ks, x) => { if (x <= ks[0][0]) return ks[0].slice(1); let i = 0; while (i < ks.length - 2 && x > ks[i + 1][0]) i++;
    const [t0, ...p0] = ks[i], [t1, ...p1] = ks[i + 1]; const e = ease(clamp((x - t0) / (t1 - t0))); return p0.map((v, j) => lerp(v, p1[j], e)); };
  const struggle = (o.struggle || 0) * (1 - seg(dt, -0.05, 0.05));
  const T1 = 0.45; // the hands let go here: B is over the edge
  // the joined hands (edge frame, A studs: along n out over the drop, up): reaching down, heaved up, pulled back
  const gAt = x => { const [gn, gy] = K([[0, 0.12, -0.12], [0.2, -0.2, 1.5], [T1, -1.8, 2.5]], x);
    return E.clone().add(n.clone().multiplyScalar(gn * sA)).add(V(0, (gy + struggle * Math.sin(t * 38) * 0.06) * sA, 0)); };
  // B while held: its torso pitch and arm direction are keyed, its centre hangs from the grips exactly
  const bHeld = x => {
    const G = gAt(x), [th] = K([[0, 0], [0.15, -0.12], [T1, -1.05]], x), k = ease(seg(x, 0.1, T1 - 0.03));
    const arm = up.clone().lerp(n.clone().negate().add(V(0, 0.25, 0)).normalize(), k).normalize(); // overhead -> toward A
    const latErr = lat - R6.PIV[0] * sB, L = Math.sqrt(Math.max(0.01, (REACH * sB) ** 2 - latErr * latErr));
    const pivOff = V(0, R6.PIV[1], 0).applyQuaternion(qE(th, 0, 0)).multiplyScalar(sB).applyQuaternion(qY(ryB));
    const C = G.clone().sub(arm.multiplyScalar(L)).sub(pivOff);
    // never inside the wall below the edge
    const into = -C.clone().sub(E).dot(n) + R6.HALF_D * sB + 0.02;
    if (C.y < E.y && into > 0) C.add(n.clone().multiplyScalar(into));
    return { C, th, G };
  };
  const hang = dt < 0 ? Math.sin(t * 2.1) : 0;
  let CB, thB, G;
  if (dt < T1) { const h = bHeld(Math.max(0, dt)); CB = h.C; thB = h.th + 0.03 * hang; G = h.G; }
  else { // over the edge: kneel on the ledge, then stand up
    const h = bHeld(T1), x = dt - T1;
    const [bo, th, kn] = K([[0, 0, -1.05, 0], [0.18, -0.55, -0.45, 1], [0.32, -0.7, -0.3, 0.85], [0.6, -0.95, 0, 0]], x);
    const Kb = kneel(kn, th, 'L');
    const Cend = E.clone().add(n.clone().multiplyScalar(bo * sB * 2)).add(V(0, (R6.TC + Kb.dy) * sB, 0));
    CB = h.C.clone().lerp(Cend, ease(seg(x, 0, 0.18)) * 0.85 + 0.15 * seg(x, 0, 0.18)); if (x > 0.18) CB = Cend; thB = th; G = h.G;
  }
  const b = plan(V(CB.x, CB.y - R6.TC * sB, CB.z), ryB);
  const release = ease(seg(dt, T1 - 0.05, T1 + 0.12));
  if (dt >= T1) { const x = dt - T1, [, , kn] = K([[0, 0, -1.05, 0], [0.18, -0.55, -0.45, 1], [0.32, -0.7, -0.3, 0.85], [0.6, -0.95, 0, 0]], x); merge(b, kneel(kn, thB, 'L').bones); }
  else {
    setB(b, 'Torso', qE(thB, 0, 0));
    // dangling legs: a slow swing while hanging, scrabbling at the wall during the heave, trailing behind as he dives over
    const sw = dt < 0 ? hang * 0.12 + struggle * Math.sin(t * 8.5) * 0.38 : Math.sin(dt * 24) * 0.4 * (1 - seg(dt, 0.25, T1)); // o.struggle: the legs kick (v1 s85-86)
    setB(b, 'LegL', qE(0.1 + sw - thB * 0.35, 0, -0.05)); setB(b, 'LegR', qE(0.02 - sw - thB * 0.35, 0, 0.05));
  }
  const gR = G.clone().add(right(ry).multiplyScalar(lat)), gL = G.clone().add(right(ry).multiplyScalar(-lat));
  const wHold = 1 - release;
  b.ik.push({ side: 'R', to: gL.clone(), w: wHold }, { side: 'L', to: gR.clone(), w: wHold }); // B's right hand is on A's left
  if (release > 0) { setB(b, 'ArmL', qE(0.9 - 0.7 * seg(dt, T1 + 0.2, T1 + 0.5), 0, -0.15), release); setB(b, 'ArmR', qE(0.9 - 0.7 * seg(dt, T1 + 0.2, T1 + 0.5), 0, 0.15), release); }
  addTo(b, 'Head', dt < 0.25 ? 0.4 : 0.1, 0, 0);
  // A: kneeling, leaning over the edge; heaves up and back to standing; slides along n so the grip stays exact
  const [leanA0, knA] = K([[0, -0.85, 0.75], [0.2, -0.3, 0.35], [T1, 0.28, 0], [T1 + 0.3, 0.06, 0], [T1 + 0.55, 0, 0]], Math.max(0, dt));
  const leanA = leanA0 + struggle * Math.sin(t * 31) * 0.025;
  const KA = kneel(knA, leanA, 'L');
  let shift = 0;
  if (dt < T1 + 0.1) {
    const piv = body(A, posA, ry, KA.bones.Torso.q, KA.dy).pivot('R');
    shift = reachShift(piv, gR, REACH * sA, n, -2.6 * sA, 0.6 * sA);
  }
  if (dt >= T1 - 0.05) { // keep the shift reached at the release
    const piv = body(A, posA, ry, kneel(0, 0.28).bones.Torso.q, kneel(0, 0.28).dy).pivot('R');
    const s1 = reachShift(piv, gAt(T1).add(right(ry).multiplyScalar(lat)), REACH * sA, n, -2.6 * sA, 0.6 * sA);
    shift = lerp(shift, s1, ease(seg(dt, T1 - 0.05, T1 + 0.1))) - 0.9 * sA * ease(seg(dt, T1, T1 + 0.35)); // steps back as B lands
  }
  const a = plan(posA.clone().add(n.clone().multiplyScalar(shift)), ry);
  merge(a, KA.bones); a.lift = V(0, KA.dy * sA, 0);
  a.ik.push({ side: 'R', to: gR.clone(), w: wHold }, { side: 'L', to: gL.clone(), w: wHold });
  if (release > 0) { setB(a, 'ArmL', qE(0.5 - 0.35 * seg(dt, T1 + 0.1, T1 + 0.5), 0, -0.1), release); setB(a, 'ArmR', qE(0.5 - 0.35 * seg(dt, T1 + 0.1, T1 + 0.5), 0, 0.1), release); }
  addTo(a, 'Head', -0.5 * (1 - seg(dt, 0.15, 0.5)) + 0.08, 0, 0);
  a.face = o.faceA; b.face = o.faceB;
  a.solved = b.solved = { grip: G, edge: E, shift, release };
  return { a, b };
}

// =====================================================================================================================
// PUSH — A shoves B in the chest. B keeps posB until the hit; A is solved to the contact distance in front of B.
//   mode 'fly' (ref v1 133.3 s): A's arms shoot out in 2 frames, 0.13 s of contact, then B flies back o.dist (default 2.2 *
//   sc / 0.38) LINEARLY in o.dur (0.27 s) with the arms flung out in a T, landing on the back (o.land 'lie') or a sit ('sit');
//   mode 'stumble': B staggers back ~0.9 units over 0.6 s and recovers.  o: { at (hand contact), mode, dist, dur, land, height }
export function push(A, B, posA, posB, t, o = {}) {
  const at = o.at ?? 0, dt = t - at, mode = o.mode || 'fly';
  const n = flat(posA.clone().sub(posB)); if (n.lengthSq() < 1e-6) n.set(0, 0, 1); n.normalize(); // B -> A
  const ryB = heading(posB, posB.clone().add(n)), ryA = ryB + PI, sA = A.sc, sB = B.sc;
  // --- A: wind-up (0.18 s), thrust (0.1 s), follow-through, relax ---
  const wind = 0; // no wind-up (the refs never anticipate)
  const thrust = tw(dt, -0.07, 0.07, 'linear'), relax = tw(dt, 0.45, 0.2, 'quadOut');
  const armX = lerp(0.2, 1.52, thrust) * (1 - relax) + 0.05 * relax - 0.35 * wind;
  const leanA = (0.07 * wind - 0.3 * thrust) * (1 - relax * 0.8);
  // contact distance: arms horizontal, the grips on B's chest front
  const reachH = REACH * Math.sin(1.52) + R6.PIV[1] * 0, dC = (reachH + 0.5 * Math.sin(0.3)) * sA + R6.HALF_D * sB - 0.02;
  const step = 0.18 * sA * 2 * tw(dt, -0.1, 0.13, 'quadOut'); // the step into the shove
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
  a.verb = b.verb = 'push';
  if (dt > 0) {
    const back = n.clone().negate();
    if (mode === 'fly') {
      // a short shove in contact (o.contact, 0.12 s: B is driven back, A's hands on him), then the flight
      const cp = o.contact ?? 0.13, dur = o.dur ?? 0.27, dist = (o.dist ?? 2.2) * sB / 0.38, land = o.land || 'lie';
      const c = ease(seg(dt, 0, cp)), sh = 0.32 * sB * 2 * c, th0 = 0.32 * c;
      const df = Math.max(0, dt - cp), s = clamp(df / dur);
      // ballistic: horizontal ~constant speed (a quick start), a parabola up and down
      const hs = s, hgt = (o.height ?? 0.4) * sB / 0.38 * 4 * s * (1 - s); // linear flight (8 frames)
      const endTh = land === 'lie' ? PI / 2 : 0.35, th = lerp(th0, endTh, Math.pow(s, 0.8)) * (1 + 0.1 * Math.sin(PI * s));
      const yEnd = land === 'lie' ? R6.HALF_D * sB + 0.02 : (R6.TC - 1.25) * sB;
      const bnc = 0; // no landing bounce: a hard cut usually follows
      const C = posB.clone().add(back.clone().multiplyScalar(sh + dist * hs)).add(V(0, lerp(R6.TC * sB, yEnd, ease(s)) + hgt + Math.abs(bnc), 0));
      b.pos = V(C.x, C.y - R6.TC * sB, C.z);
      setB(b, 'Torso', qE(th, 0, 0), 1);
      const fl = tw(dt, 0, 0.07, 'linear'), wob = 0;
      // the arms flung out in a T (v1 133.5 s), the legs kicked up a little, the head back; held as it lands
      const land2 = tw(df, dur, 0.15, 'quadOut');
      setB(b, 'ArmL', qE(0.3 * fl, 0, -1.45 * fl * (1 - land2) - 0.35 * land2), 1);
      setB(b, 'ArmR', qE(0.3 * fl, 0, 1.45 * fl * (1 - land2) + 0.35 * land2), 1);
      if (land === 'sit') { setB(b, 'LegL', qE(1.45 * ease(s) - th, 0, -0.08)); setB(b, 'LegR', qE(1.35 * ease(s) - th, 0, 0.08)); }
      else { setB(b, 'LegL', qE(0.55 * fl * (1 - land2) + 0.05 + wob, 0, -0.06)); setB(b, 'LegR', qE(0.35 * fl * (1 - land2) + 0.05 - wob, 0, 0.06)); }
      addTo(b, 'Head', -0.3 * fl * (1 - land2) + 0.15 * land2, 0, 0);
      b.solved = { s, landed: df > dur };
    } else { // stumble
      const dur = 0.65, s = clamp(dt / dur), dist = (o.dist ?? 0.9) * sB / 0.38;
      const hs = 1 - Math.pow(1 - s, 2.2);
      b.pos = posB.clone().add(back.clone().multiplyScalar(dist * hs));
      const lean = 0.42 * tw(dt, 0, 0.07, 'linear') * (1 - tw(dt, 0.35, 0.3, 'quadOut')); // knocked back, then upright (no spring)
      const stepPh = hs * 3 * PI, st = Math.sin(stepPh) * 0.55 * (1 - s);
      setB(b, 'Torso', qE(lean, 0, 0.06 * Math.sin(stepPh)), 1);
      setB(b, 'LegL', qE(-lean - st, 0, -0.05), 1); setB(b, 'LegR', qE(-lean + st, 0, 0.05), 1);
      const wm = 1 - s;
      setB(b, 'ArmL', qE(0.4 * wm, 0, -(0.3 + 1.1 * wm)), 1);
      setB(b, 'ArmR', qE(0.4 * wm, 0, 0.3 + 1.1 * wm), 1);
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
  const w = twIO(t, at, o.release, 0.2, 0.2);                        // the hand shoots out in 0.2 s (v1 s108), held
  const tug = (o.tug ?? 0.35) * twIO(t, at + 0.15, o.release, 0.15, 0.2);
  const pull = (o.pull || 0) * tw(dt, 0.3, 0.3, 'quadOut');
  const pB = posB.clone().add(toA.clone().multiplyScalar(pull * 0.35 * sB * 2));
  const b = plan(pB, ryB);
  // B's grabbed arm: swung out toward A; its wrist is where A's hand goes
  const bB = body(B, pB, ryB, qE(0, 0, 0));
  const piv = bB.pivot(arm);
  const dir = V(0, -1, 0).lerp(toA.clone().add(V(0, -0.9, 0)).normalize(), 0.2 + 0.5 * tug).normalize();
  const W = piv.clone().add(dir.multiplyScalar(REACH * sB * 0.82));
  b.ik.push({ side: arm, to: W.clone(), w: clamp(tug * 1.4) });
  const turn = Math.atan2(toA.dot(rB), toA.dot(fwd(ryB))); // angle to A in B's frame (+ = A on B's right)
  addTo(b, 'Torso', -0.04 * tug, -0.25 * turn * clamp(tug) * 0.5, 0);
  addTo(b, 'Head', 0.05 * tug, -clamp(turn * 0.6, -0.45, 0.45) * (dt > 0.05 ? 1 : 0), 0); // a 1-frame head snap to A
  // A: steps in if needed so the hand lands exactly; leans into the grab
  const bA = body(A, posA, ryA, qE(-0.08 * w, 0, 0));
  const shift = reachShift(bA.pivot(hand), W, REACH * sA, toB, -0.6 * sA * 2, 0.9 * sA * 2) * tw(dt, -0.05, 0.2, 'quadOut') - pull * 0.25 * sA * 2;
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
export const empty = (pos, ry = 0) => plan(pos, ry); // a plan to fill by hand (reach(), bones, add)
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
// spec-driven form for shot tables: { kind: 'hug'|'push'|'grab'|'hands'|'pull'|'carry', a: 'dan', b: 'mia',
//   pa: [x, y, z], pb: [x, y, z] (world, feet), at: seconds | 'word' (resolved with wd), ...opts of that kind,
//   poseA: {...}, poseB: {...} (extra pose() options, e.g. walk / dist / face) }
// run(S, CH, spec, t, wd) poses both characters and returns the result (r.a / r.b plans).
export function run(S, CH, sp, t, wd = null) {
  const o = { ...sp }; if (typeof o.at === 'string') o.at = wd ? wd(o.at) : 0;
  for (const k of ['release']) if (typeof o[k] === 'string') o[k] = wd ? wd(o[k]) : undefined;
  const A = CH[sp.a], B = CH[sp.b], pa = sp.pa ? V(...sp.pa) : null, pb = sp.pb ? V(...sp.pb) : null;
  const f = { hug: () => hug(A, B, pa, pb, t, o), push: () => push(A, B, pa, pb, t, o), grab: () => grabArm(A, B, pa, pb, t, o),
    hands: () => holdHands(A, B, pa, pb, t, o), pull: () => pullUp(A, B, pa, t, o), carry: () => carry(A, B, pa, t, o) }[sp.kind];
  if (!f) throw new Error('interact: unknown kind ' + sp.kind);
  const r = f(); both(S, sp.a, sp.b, r, { t, ...(sp.poseA || {}) }, { t, ...(sp.poseB || {}) }); return r;
}
export const IX = { run, empty, hug, carry, pullUp, push, grabArm, holdHands, reach, applyIX, both, kneel, armIK, legAim, body, meet, reachShift, fwd, right, heading, spr, tw, R6 };
export default IX;
