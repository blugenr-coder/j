// s22 ("We Sleep Standing Up") CAST SAFETY LAYER: fix22(E), installed by sets.js cast() right after cast21 (so every older helper
// that calls SET.reach2 / SET.sitOn / SET.midSit / SET.bend / SET.foldArms / SET.backPush21 at call time goes through it).
// It fixes the SHARED ROOT CAUSES of /home/user/j/shorts/strategy/BUG_AUDIT_19_21.md ("Recurring root causes" 1, 2, 4, 6, 9):
//
//  1. REACH TARGETS INSIDE / BEHIND THE BODY (#21 B01 B05 stIn arms up, #20 F03 reach2 on the torso, #19 F09 foldArms X).
//     SET.reach2(id, arm, X, it, { free })  every target in the torso's front column (|across| < 1.3 half-widths, from the hips to
//       above the head) is pushed to >= REACH_MIN (0.25 m x the body scale) in front of the torso's front face; after the IK the arm
//       is checked against the torso / head (SAT boxes, SET.limbClash22: the outer 55 % of the arm, joints excluded) and pushed further forward until it clears. { free:
//       true } skips the clamp (a hand that MUST touch the own body: say so in the shot and check it at 0.25x).
//     SET.safeTarget22(id, arm, X)  the clamp alone (returns a new point).
//     SET.reachAt22(id, X, w, o)    BOTH arms toward world point X (a book on a table, a window latch): hands +-0.12 m apart, weight w
//       (0..1, eased by the caller). The engine pose option { reach: w, reachAt: X } (web/scene.js S()) calls this: the old
//       { reach } WITHOUT a target now reaches forward (1.45 rad, a hand-out-in-front), no longer straight up (the #21 bug).
//     SET.stIn22(id, p, ry, t, face, pose)  the act helper the #21 acts called stIn, fixed: pose.reachAt + pose.reach aim AT the
//       target; feet grounded.
//     SET.foldArms (cast19) RESTAGED: an R6 arm is a straight 1-stud block, crossed arms always cut each other and the chest; the
//       stern beat is now hands clasped BEHIND the back (o.wave variant unchanged). Measured in a top view: any inward swing of a
//       straight arm toward the centre line sinks it into the torso's front corner, so SET.reach2 also walks a target OUT to the arm's
//       own side until the arm's outer block (SET.limbClash22) clears.
//     SET.unclipArms22(id)  the safety net run on EVERY active character every frame (sets.js postPose, after the engine's look
//       pass): an arm block that is > tol inside its own torso / head is swung forward / out by the smallest step that clears it
//       (deterministic search). Every such rescue is logged in SET.qa22.fixed (src/qa22.js reports it: fix the hand target at
//       its source). userData.noArmFix on ch.g opts a character out.
//  2. HARD SWITCHES (#20 F01 grab, #20 F06 mop hand-over, #19 F01 target before the cut): eased weights, >= 0.25 s.
//     SET.ramp22(t, t0, dur = 0.3)       sm() ramp 0..1 starting at t0, never shorter than 0.25 s.
//     SET.reachW22(id, arm, X, w)        an arm part-way (slerp by w) from its current pose to the safe reach of X.
//     SET.mix22(ids, w, fnA, fnB, objs)  stage pose A (fnA()), then pose B (fnB()), and show the joint-by-joint slerp by w (+ the
//       root position / rotation, + the transforms of the listed objects, which must be the SAME instances in both).
//     SET.grabProp22(obj, id, arm, rest, w, o)  a prop from its resting transform { p, q } into the hand: the arm reaches the prop
//       over w 0..0.5, the prop then travels with the hand over w 0.5..1 (no frame where it jumps). Returns { hand }.
//     SET.handOver22(obj, giver, gArm, taker, tArm, u, o)  a hand-over over u 0..1: the taker's arm comes in (0..0.4), the prop
//       travels from the giver's grip to the taker's (0.25..0.75), the giver's arm goes home (0.6..1). Nothing snaps.
//  4. SIT CONTACT (#19 F07 sat in the air before the swing arrived, F08 hips in the armrest).
//     SET.seatGate22(seat, seatNow)  1 when the seat point the pose was solved for is within 5 cm of where the seat really is now,
//       easing to 0 at 20 cm. SET.sitOn(id, seat, ry, t, o) and SET.midSit(...) take o.seatNow (the real seat point this frame,
//       e.g. from the moving chair) and o.standAt (the feet when standing): when the seat is not under the hips the character
//       stays standing (mixed by the gate weight, no snap). Without o.seatNow they behave as before.
//  6. RIGID R6 LIMITS (#21 B13 owl neck, B09 deep bend shot head-on, B07 plank lean).
//     SET.postPose22  (every frame, every active character) clamps the Head joint to yaw +-HEAD.yaw (0.5 rad), pitch -0.45..0.5,
//       roll +-0.3. userData.noClamp on ch.g opts out (the Long Man is not an R6 cast member).
//     SET.bend(id, th) clamped to BEND_MAX (0.85 rad); SET.backPush21 lean <= 0.25 / backLean <= 0.2.
//  9. COPLANAR FACES (#19 F04 porch step z-fighting with the lawn).
//     SET.groundSafe22(grounds, pieces, o)  ground meshes get polygonOffset (pushed back: factor 1, units 4); every piece whose
//       bottom is within 1.2 cm of the ground under it is lifted to 1.5 cm above it. Call it at the end of a set build. boot()
//       also runs the polygonOffset half on every world mesh named like a ground (grass / road / walk / floor / lawn / ground).
//
// QA hooks (read by web/qa22probe.js / src/qa22.js, never change a frame): SET.qa22 = { state: { id: { kind, surf } }, allow: [...],
// rooms: [...], fixed: [...] } reset every frame. SET.qaState22(id, kind, surf) declares a character's contact this frame:
// 'feet' (default), 'seat', 'lie', 'back' (strapped to a board: surf = the board mesh / group), 'air' (flying, dangling: no contact
// check). SET.qaAllow22(a, b, o) whitelists an intended touch this frame (a hug: parts, tol). SET.qaRoom22(box3) the interior bounds
// the lens must stay in this frame. Props: obj.userData.qaProp = true (moving prop: checked against people), qaHeldBy = id (its holder's
// arms are allowed to touch it), qaRest = true (resting prop: contact checked).
//
// FIX22=0 (env, src/page.js -> ?fix22=0) switches every fix off: the BEFORE stills of web/test/roots22.js. Renders never set it.
export function fix22(E) {
  const { THREE, SET, CH, v3, PI } = E;
  const ON = E.Q.get('fix22') !== '0'; SET.FIX22 = ON;
  const sm = (a, b, x) => { const u = Math.min(1, Math.max(0, (x - a) / (b - a))); return u * u * (3 - 2 * u); };
  const cl = (x, a, b) => Math.min(b, Math.max(a, x));
  const ST = id => (CH[id] ? CH[id].sc : 0.407) / 0.407;                    // body scale vs Daniel
  const fwdOf = ry => v3(-Math.sin(ry), 0, -Math.cos(ry)), rightOf = ry => v3(Math.cos(ry), 0, -Math.sin(ry));
  const REACH_MIN = 0.25, HEAD = { yaw: 0.5, up: 0.5, down: 0.45, roll: 0.3 }, BEND_MAX = 0.85;
  SET.REACH_MIN22 = REACH_MIN; SET.HEAD22 = HEAD; SET.BEND_MAX22 = BEND_MAX;
  const JK = ['Torso', 'Head', 'ArmL', 'ArmR', 'LegL', 'LegR'];
  const _q = new THREE.Quaternion(), _e = new THREE.Euler();

  // ------------------------------------------------------------------------------------------------ QA bookkeeping (per frame)
  SET.qa22 = { state: {}, allow: [], rooms: [], fixed: [] };
  SET.qaReset22 = () => { const Q = SET.qa22; Q.state = {}; Q.allow = []; Q.rooms = []; Q.fixed = []; };
  SET.qaState22 = (id, kind, surf = null) => { SET.qa22.state[id] = { kind, surf }; };
  SET.qaAllow22 = (a, b, o = {}) => { SET.qa22.allow.push({ a, b, parts: o.parts || null, tol: o.tol ?? 0.15 }); };
  SET.qaRoom22 = box => { SET.qa22.rooms.push(box); };

  // ------------------------------------------------------------------------------------------------ torso frame
  const torsoFrame = id => { const B = SET.partBox(id, 'Torso'), ch = CH[id]; const q = ch.P.Torso.getWorldQuaternion(new THREE.Quaternion());
    const R = v3(1, 0, 0).applyQuaternion(q), U = v3(0, 1, 0).applyQuaternion(q), F = v3(0, 0, -1).applyQuaternion(q);   // the body faces local -Z
    const ext = d => B.ax.reduce((m, a, i) => m + Math.abs(a.dot(d)) * B.h[i], 0);
    return { c: B.c, R, U, F, hw: ext(R), hh: ext(U), hd: ext(F) }; };
  SET.torsoFrame22 = torsoFrame;
  // 1. the clamp: a target in the torso's front column comes out to >= REACH_MIN in front of the front face
  const safeTarget = (id, k, X, extra = 0) => { const T = torsoFrame(id), d = X.clone().sub(T.c);
    const u = d.dot(T.R), v = d.dot(T.U), w = d.dot(T.F), m = REACH_MIN * cl(ST(id), 0.5, 6) + extra;
    if (Math.abs(u) > 1.3 * T.hw || v < -1.7 * T.hh || v > 2.6 * T.hh || w < -T.hd) return X.clone();   // beside / below / above / behind: untouched
    if (w >= T.hd + m) return X.clone();
    return X.clone().addScaledVector(T.F, T.hd + m - w); };
  SET.safeTarget22 = (id, k, X) => safeTarget(id, k, X);
  // limb clash WITHOUT the joints: cast12's selfClash compares whole blocks, and an R6 arm swung forward always overlaps the shoulder
  // corner of its own torso by ~0.1 m (the pivot sits inside the shoulder): every reach read as a clash. Here an arm / leg is its
  // OUTER 55 % (the hand / foot end), tested (SAT, oriented boxes) against the own torso, head, the other arm and the legs.
  const partMesh = (ch, k) => k === 'Head' ? ch.P.HeadMesh : (ch.P[k].children.find(n => n.isMesh && !/Accessory/i.test(n.name)) || ch.P[k].children.find(n => n.isMesh));
  // an oriented box of a part mesh; with endPt: only the OUTER share of its longest axis, on the side nearest endPt (hand / foot end)
  const obbOf = (m, share = 1, endPt = null) => { if (!m.geometry.boundingBox) m.geometry.computeBoundingBox(); const b = m.geometry.boundingBox;
    const lo = b.min.clone(), hi = b.max.clone(), sz = b.getSize(v3()), ax = sz.x >= sz.y && sz.x >= sz.z ? 'x' : sz.y >= sz.z ? 'y' : 'z';
    if (endPt && share < 1) { const a = b.min.clone(), c = b.max.clone(); const mid = b.getCenter(v3()); a.x = c.x = mid.x; a.y = c.y = mid.y; a.z = c.z = mid.z; a[ax] = b.min[ax]; c[ax] = b.max[ax];
      const atMin = m.localToWorld(a).distanceTo(endPt) < m.localToWorld(c).distanceTo(endPt);
      if (atMin) hi[ax] = b.min[ax] + sz[ax] * share; else lo[ax] = b.max[ax] - sz[ax] * share; }
    const c = lo.clone().add(hi).multiplyScalar(0.5), h = hi.clone().sub(lo).multiplyScalar(0.5);
    const M = m.matrixWorld, axs = [0, 1, 2].map(i => v3().setFromMatrixColumn(M, i)), len = axs.map(a => a.length());
    return { c: c.applyMatrix4(M), ax: axs.map(a => a.normalize()), h: [h.x * len[0], h.y * len[1], h.z * len[2]] }; };
  const sat = (A, B) => { const axes = [...A.ax, ...B.ax]; for (const a of A.ax) for (const b of B.ax) { const x = v3().crossVectors(a, b); if (x.lengthSq() > 1e-8) axes.push(x.normalize()); }
    const d = B.c.clone().sub(A.c); let mn = Infinity;
    for (const Lx of axes) { const ra = A.h[0] * Math.abs(A.ax[0].dot(Lx)) + A.h[1] * Math.abs(A.ax[1].dot(Lx)) + A.h[2] * Math.abs(A.ax[2].dot(Lx));
      const rb = B.h[0] * Math.abs(B.ax[0].dot(Lx)) + B.h[1] * Math.abs(B.ax[1].dot(Lx)) + B.h[2] * Math.abs(B.ax[2].dot(Lx));
      const o = ra + rb - Math.abs(d.dot(Lx)); if (o <= 0) return 0; mn = Math.min(mn, o); } return mn; };
  SET.sat22 = sat; SET.obb22 = obbOf;
  const OUTER = 0.55;
  SET.limbClash22 = (id, o = {}) => { const ch = CH[id]; ch.g.updateMatrixWorld(true); const tol = o.tol ?? 0.03 * ST(id), out = [];
    const endOf = k => k === 'ArmL' || k === 'ArmR' ? SET.hand(id, k) : ch.P[k].localToWorld(v3(0, -2, 0));
    const box = (k, outer) => outer ? obbOf(partMesh(ch, k), OUTER, endOf(k)) : obbOf(partMesh(ch, k));
    const pairs = o.pairs || [['ArmL', 'Torso'], ['ArmR', 'Torso'], ['ArmL', 'Head'], ['ArmR', 'Head'], ['ArmL', 'ArmR'], ['ArmL', 'LegL'], ['ArmR', 'LegR'], ['ArmL', 'LegR'], ['ArmR', 'LegL'], ['LegL', 'LegR']];
    for (const [a, b] of pairs) { const outerB = /Arm|Leg/.test(b); const d = sat(box(a, true), box(b, outerB)); if (d > tol) out.push({ a: id + '.' + a, b: id + '.' + b, d: +d.toFixed(3) }); }
    return out; };
  const armHits = (id, k, tol) => SET.limbClash22(id, { tol, pairs: [[k, 'Torso'], [k, 'Head']] });
  const tolOf = id => 0.03 * ST(id);
  const reach2_0 = SET.reach2;
  SET.reach2_0 = reach2_0;
  SET.reach2 = (id, k, target, it = 3, o = {}) => {
    if (!ON || o.free || !CH[id] || (k !== 'ArmL' && k !== 'ArmR')) return reach2_0(id, k, target, it);
    let X = safeTarget(id, k, target), h = reach2_0(id, k, X, it);
    // measured: an R6 arm that swings IN toward the centre line cuts into the torso's front corner (checked from above: a hand target
    // 0.3 m in front, on the centre line, sinks the arm 19 cm into the chest). Walk the target OUT toward the arm's own side (and a
    // little forward) until the arm's outer block is clear of the own torso / head.
    const T = torsoFrame(id), sg = k === 'ArmR' ? 1 : -1, s = ST(id);
    for (let n = 1; n <= 10 && armHits(id, k, tolOf(id)).length; n++) { X = safeTarget(id, k, target).addScaledVector(T.R, sg * 0.06 * n * s).addScaledVector(T.F, 0.025 * n * s); h = reach2_0(id, k, X, it); }
    return h; };
  // weighted reach: from the current arm pose toward the safe reach of X by w
  SET.reachW22 = (id, k, X, w, o = {}) => { const J = CH[id].P[k]; if (w <= 0) return SET.hand(id, k);
    const q0 = J.quaternion.clone(), p0 = J.position.clone(); SET.reach2(id, k, X, 3, o); if (w >= 1 || !ON) return SET.hand(id, k);
    const q1 = J.quaternion.clone(), p1 = J.position.clone(); J.quaternion.copy(q0).slerp(q1, w); J.position.copy(p0).lerp(p1, w); return SET.hand(id, k); };
  SET.reachAt22 = (id, X, w = 1, o = {}) => { const ch = CH[id]; if (!ch) return null; ch.g.updateMatrixWorld(true);
    const rt = rightOf(ch.g.rotation.y), s = o.spread !== undefined ? o.spread * ST(id) : 1.1 * torsoFrame(id).hw;   // hands about shoulder-width apart: R6 arms swung IN cut the chest
    const hl = SET.reachW22(id, 'ArmL', X.clone().addScaledVector(rt, -s), w, o), hr = SET.reachW22(id, 'ArmR', X.clone().addScaledVector(rt, s), w, o);
    return { hl, hr }; };
  SET.stIn22 = (id, p, ry, t, face = 'normal', pose = {}) => { if (!CH[id]) return null; const { reachAt, reach, ...rest } = pose;
    E.S(id, p.clone(), ry, { t, face, calm: true, ...rest }); SET.groundFeet(id);
    if (reachAt && reach > 0) SET.reachAt22(id, reachAt, reach); return CH[id]; };
  // folded arms: an R6 arm is a straight 1-stud block, so crossed arms always pass through each other and through the chest (#19
  // F09; measured: any inward swing cuts the torso). RESTAGED: the same stern beat with the hands clasped BEHIND the back (arms swung
  // back 0.38 rad, a touch in), fists; o.wave (the cast19 wave variant) is left as it was.
  const fold0 = SET.foldArms;
  if (fold0) SET.foldArms = (id, p, ry, t, o = {}) => { if (!ON || o.wave) return fold0(id, p, ry, t, o);
    const ch = fold0(id, p, ry, t, o);
    SET.aim(id, 'ArmL', -0.38, 0, -0.06); SET.aim(id, 'ArmR', -0.38, 0, 0.06); if (SET.hands) SET.hands(id, 'fist', 'fist');
    if (o.sigh === undefined) ch.P.Head.quaternion.premultiply(_q.setFromEuler(_e.set(0.06, 0, 0)));
    return ch; };
  // the safety net: an arm inside its own torso / head swings forward / out (smallest step first)
  const CAND = []; for (let s = 1; s <= 12; s++) for (const [a, b] of [[1, 0], [0, 1], [1, 1], [0.5, 1], [1, 0.5]]) CAND.push([0.1 * s * a, 0.1 * s * b]);
  SET.unclipArms22 = (id) => { const ch = CH[id]; if (!ch || !ON || ch.g.userData.noArmFix) return 0; let n = 0; const tol = tolOf(id);
    for (const k of ['ArmL', 'ArmR']) { const d0 = armHits(id, k, tol); if (!d0.length) continue;
      const J = ch.P[k], q0 = J.quaternion.clone(), sg = k === 'ArmR' ? 1 : -1; let ok = false;
      for (const [fx, oz] of CAND) { J.quaternion.copy(q0).premultiply(_q.setFromEuler(_e.set(fx, 0, sg * oz))); if (!armHits(id, k, tol).length) { ok = true; break; } }
      if (!ok) J.quaternion.copy(q0);
      SET.qa22.fixed.push({ id, arm: k, d: d0[0].d, ok }); n++; }
    return n; };
  // the R6 limits pass (head) + the arm net, after the engine's look pass (web/scene.js stage -> SETS.postPose)
  SET.postPose22 = () => { if (!ON) return;
    for (const ch of E.allChars) { if (!ch.g.visible || !ch.g.userData.active || ch.g.userData.noClamp) continue;
      const q = ch.P.Head.quaternion; _e.setFromQuaternion(q, 'YXZ');
      const y = cl(_e.y, -HEAD.yaw, HEAD.yaw), x = cl(_e.x, -HEAD.down, HEAD.up), z = cl(_e.z, -HEAD.roll, HEAD.roll);
      if (y !== _e.y || x !== _e.x || z !== _e.z) q.setFromEuler(_e.set(x, y, z, 'YXZ'));
      SET.unclipArms22(ch.id); } };

  // ------------------------------------------------------------------------------------------------ 2. eased weights
  SET.ramp22 = (t, t0, dur = 0.3) => sm(t0, t0 + Math.max(0.25, dur), t);
  const snapOf = (ids, objs) => ({ c: ids.map(id => { const ch = CH[id]; return { p: ch.g.position.clone(), q: ch.g.quaternion.clone(), J: JK.map(k => [ch.P[k].quaternion.clone(), ch.P[k].position.clone()]) }; }),
    o: objs.map(o => ({ p: o.position.clone(), q: o.quaternion.clone(), s: o.scale.clone(), v: o.visible })) });
  SET.mix22 = (ids, w, fnA, fnB, objs = []) => { ids = [].concat(ids);
    if (!ON) { (w < 0.5 ? fnA : fnB)(); return; }
    if (w <= 0) { fnA(); return; } if (w >= 1) { fnB(); return; }
    fnA(); const A = snapOf(ids, objs); fnB(); const B = snapOf(ids, objs);
    ids.forEach((id, n) => { const ch = CH[id], a = A.c[n], b = B.c[n]; ch.g.position.copy(a.p).lerp(b.p, w); ch.g.quaternion.copy(a.q).slerp(b.q, w);
      JK.forEach((k, j) => { ch.P[k].quaternion.copy(a.J[j][0]).slerp(b.J[j][0], w); ch.P[k].position.copy(a.J[j][1]).lerp(b.J[j][1], w); }); ch.g.updateMatrixWorld(true); });
    objs.forEach((o, n) => { const a = A.o[n], b = B.o[n]; o.position.copy(a.p).lerp(b.p, w); o.quaternion.copy(a.q).slerp(b.q, w); o.scale.copy(a.s).lerp(b.s, w); o.visible = a.v || b.v; }); };
  // a prop's grip transform in a hand: the hand end + the arm's world rotation x o.q (prop local), o.off along the arm
  const gripT = (id, arm, o = {}) => { const ch = CH[id]; ch.g.updateMatrixWorld(true); const J = ch.P[arm];
    const p = SET.hand(id, arm).add(o.off ? o.off.clone().applyQuaternion(J.getWorldQuaternion(new THREE.Quaternion())) : v3(0, 0, 0));
    const q = J.getWorldQuaternion(new THREE.Quaternion()).multiply(o.q || new THREE.Quaternion()); return { p, q }; };
  SET.gripT22 = gripT;
  const putObj = (obj, p, q) => { const par = obj.parent; obj.position.copy(p); obj.quaternion.copy(q);
    if (par) { par.updateMatrixWorld(true); obj.position.copy(par.worldToLocal(p.clone())); obj.quaternion.premultiply(par.getWorldQuaternion(new THREE.Quaternion()).invert()); } };
  SET.grabProp22 = (obj, id, arm, rest, w, o = {}) => { const wa = ON ? sm(0, 0.5, w) : (w > 0.5 ? 1 : 0), wp = ON ? sm(0.5, 1, w) : (w > 0.5 ? 1 : 0);
    SET.reachW22(id, arm, rest.p, wa, o); const G = gripT(id, arm, o);
    putObj(obj, rest.p.clone().lerp(G.p, wp), rest.q.clone().slerp(G.q, wp)); obj.userData.qaProp = true; obj.userData.qaHeldBy = wp > 0.5 ? id : null;
    return { hand: SET.hand(id, arm) }; };
  SET.handOver22 = (obj, giver, gArm, taker, tArm, u, o = {}) => {
    const wT = ON ? sm(0, 0.4, u) : (u > 0.5 ? 1 : 0), wM = ON ? sm(0.25, 0.75, u) : (u > 0.5 ? 1 : 0), wG = ON ? 1 - sm(0.6, 1, u) : (u > 0.5 ? 0 : 1);
    const G0 = gripT(giver, gArm, o.giverGrip || o);
    // the meeting point: in front of the taker's chest (safe), the taker reaches for the prop's current spot
    const tP = o.meet || SET.safeTarget22(taker, tArm, G0.p);
    const P = G0.p.clone().lerp(tP, wM);
    SET.reachW22(taker, tArm, P, wT, o); SET.reachW22(giver, gArm, P, wG, o);
    const Gt = gripT(taker, tArm, o.takerGrip || o), Gg = gripT(giver, gArm, o.giverGrip || o);
    putObj(obj, Gg.p.clone().lerp(Gt.p, wM), Gg.q.clone().slerp(Gt.q, wM));
    obj.userData.qaProp = true; obj.userData.qaHeldBy = wM < 0.1 ? giver : wM > 0.9 && wG < 0.5 ? taker : [giver, taker]; return { p: obj.position.clone() }; };

  // ------------------------------------------------------------------------------------------------ 4. sit only on a seat that is there
  SET.seatGate22 = (seat, seatNow) => { if (!seatNow) return 1; const d = seat.distanceTo(seatNow); return 1 - sm(0.05, 0.2, d); };
  const standFn = (id, seat, ry, t, o) => () => { const p = (o.standAt || seat.clone().addScaledVector(fwdOf(ry), 0.45 * ST(id))).clone();
    E.S(id, p, ry, { t, calm: true, face: o.face, nostance: true }); SET.groundFeet(id, o.gy || SET.gy); };
  const sitOn0 = SET.sitOn;
  if (sitOn0) SET.sitOn = (id, seat, ry, t, o = {}) => { if (!ON || !o.seatNow) return sitOn0(id, seat, ry, t, o);
    const w = SET.seatGate22(seat, o.seatNow); if (w >= 1) return sitOn0(id, seat, ry, t, o);
    SET.mix22([id], w, standFn(id, seat, ry, t, o), () => sitOn0(id, seat, ry, t, o)); return CH[id]; };
  const midSit0 = SET.midSit;
  if (midSit0) SET.midSit = (id, seat, ry, k, t, o = {}) => { if (!ON || !o.seatNow) return midSit0(id, seat, ry, k, t, o);
    return midSit0(id, seat, ry, Math.min(k, SET.seatGate22(seat, o.seatNow)), t, o); };

  // ------------------------------------------------------------------------------------------------ 6. R6 limits
  const bend0 = SET.bend;
  if (bend0) SET.bend = (id, th) => bend0(id, ON ? cl(th, -BEND_MAX, BEND_MAX) : th);
  const back0 = SET.backPush21;
  if (back0) SET.backPush21 = (front, back, pl, s, side, t, o = {}) => back0(front, back, pl, s, side, t, ON ? { ...o, lean: Math.min(o.lean ?? 0.42, 0.25), backLean: Math.min(o.backLean ?? 0.3, 0.2) } : o);

  // ------------------------------------------------------------------------------------------------ 9. ground contact
  const offsetGround = m => { for (const mt of [].concat(m.material)) { if (!mt || mt.polygonOffset) continue; mt.polygonOffset = true; mt.polygonOffsetFactor = 1; mt.polygonOffsetUnits = 4; mt.needsUpdate = true; } };
  SET.groundSafe22 = (grounds, pieces = [], o = {}) => { const G = [].concat(grounds); const meshes = [];
    for (const g of G) g.traverse(n => { if (n.isMesh) meshes.push(n); });
    if (ON) meshes.forEach(offsetGround);
    const rc = new THREE.Raycaster(), lifted = [];
    for (const pc of pieces) { pc.updateMatrixWorld(true); const b = new THREE.Box3().setFromObject(pc); if (b.isEmpty()) continue;
      const c = b.getCenter(v3()); rc.set(v3(c.x, b.max.y + 2, c.z), v3(0, -1, 0)); rc.far = (b.max.y - b.min.y) + 4;
      const h = rc.intersectObjects(meshes, false)[0]; if (!h) continue; const gap = b.min.y - h.point.y;
      if (ON && Math.abs(gap) < (o.within ?? 0.012)) { const dy = (o.lift ?? 0.015) - gap; pc.position.y += dy; pc.updateMatrixWorld(true); lifted.push([pc.name, +dy.toFixed(4)]); } }
    return { grounds: meshes.length, lifted }; };
  SET.groundAuto22 = (root = E.world) => { if (!ON) return 0; let n = 0; root.traverse(m => { if (!m.isMesh || !/grass|road|walk|floor|lawn|ground|street|cobble/i.test(m.name)) return;
    m.geometry.computeBoundingBox(); const b = m.geometry.boundingBox, s = b.getSize(v3()); if (Math.min(s.x, s.y, s.z) > 0.25 && s.y > 0.25) return; offsetGround(m); n++; }); return n; };

  // ------------------------------------------------------------------------------------------------ the #22 cast layer (cast part)
  cast22(E);
}

// =====================================================================================================================================
// s22 CAST LAYER (cast part): cast22(E), called at the end of fix22(E) (so after cast21 + the safety layer). Every helper is a PURE
// function of its arguments (t / k / u): call it from a shot every frame. Per-frame state (board rattle offsets, the Mayor's nightcap,
// the blankets, the dogs, the opened straps) is reset by SET.qaReset22 (sets.js reset() calls it first every frame).
// Faces: src/faces_r22.py -> faces/r22_* + dg_r22_* (Daniel's glasses versions automatic). Proof + QA: web/test/cast22t.js
// (TEST=cast22t), docs/CAST_22.md.
//
// WHO (ids, #22 looks)
//   dan    Daniel (12): GLASSES on every face (dg_ automatic, incl. the r22 faces), DARK hair, blue hoodie, jeans, red sneakers.
//   mia    Mia (7): yellow + two pigtails (cast18/19/20).          mom / dad: background sleepers (closed faces).
//   baker  the baker (cast15 av_lunchlady: white chef's jacket + toque); face 'flour' = beaming with flour smudges.
//   groom  THE FRIEND'S DAD (SET.FRIENDDAD22 = 'groom'): the black suit, the cast21 BOW TIE + boutonniere REMOVED, a red LOOSENED
//          TIE (three.js: knot pulled down + askew, tapered blade with stripes); face 'grin'; SET.thumbsUp22 / SET.leanOut22.
//   mayor  the Mayor (cast20: top hat, red sash, moustache, belly); SET.nightcap22(true) this frame = the red / white striped
//          NIGHTCAP (pompom, bent tip) replacing the top hat (lines 32-33). FIX LIST: no longer shown (it read as a party hat):
//          the Mayor keeps his top hat in L32-L33; SET.nightcap22.force(on) for tests.
//   v0..v35, t1..t6, k1..k8 ... townsfolk (cast14-21 extras: any of them can be strapped with SET.sleepOn22).
//   dog    LIB assets/dog.glb (not an R6): SET.dog22(key, p, ry, t, o) a trotting dog (legs / tail / bob), SET.dogRun22 (circles round
//          the bonfire, 34), SET.dogGrump22(dogObj, k) grumpy brows on any dog instance (the board dog of line 3).
// MOODS (SET.face22(id, mood) -> face name):  Daniel: calm 'friendly', scared 'fright', realising 'realise', determined 'brave',
//   happy 'happy', honest scream 'honest' (28), whisper 'whisper' (35), narrow 'narrow' (13), wide 'huge' (11-12), asleep 'closed'.
//   Mia: brave-fake 'fake' (10, 23), scared 'fright', sobbing 'sob' (29), happy 'grin', yep 'yep' (19), whisper 'whisper', asleep 'closed'.
//   The Mayor: yawn 'yawn', shriek 'shriek', frozen 'huge'.  The baker: 'flour'.  The friend's dad: 'grin'.
//
// POSE HELPERS (all return { ch, ... } or the character; the contacts are SOLVED and MEASURED, every one declares its QA contact)
//   SET.sleepOn22(id, B, t, o)     STRAPPED TO BOARD B (town22 SET.board22): back flat ON the plank, heels ON the footrest, arms down
//                                  at the sides UNDER the straps, head tilted on the pillow (asleep) or up (o.awake 0..1, o.lookAt
//                                  world point: head yaw <= 0.45). o.rattle 0..1 = the board rattles (6 Hz, 3 mm) and the body with
//                                  it; o.tremble 0..1 = Mia shaking (torso / head / arms 6 Hz). o.face, o.pillow (material), o.tiltSide.
//                                  Uses SET.strapOn22 (props/world) for the straps + pillow; declares qaState22(id, 'back', B).
//   SET.strapFall22(id, B, t, tSnap, o)  line 11: before tSnap = sleepOn22 awake (o.face0 'fright'); from tSnap the chest strap is
//                                  SNAPPED (B.userData.o.snapped) and the lower straps hang OPEN, the body slides off the footrest and
//                                  falls FLAT ON ITS BACK onto the floor in o.dur (0.5 s, accelerating), head toward the wall, clear
//                                  of the footrest (SAT-checked every frame), then one 3 cm settle (never below the floor). Arms fly
//                                  up and drop back, face 'huge' on landing. 'air' while falling, 'lie' after. Returns { s, landed }.
//   SET.floorLie22(id, c, dir, t, o)  LYING FLAT on the floor (y = o.y ?? c.y): torso centre over c, head toward dir, arms at the
//                                  sides, the whole body (incl. hair) ON the floor (lowest point +4 mm); o.turn (head yaw, rad) or
//                                  o.lookAt (world), o.face, o.breath. Declares 'lie'.
//   SET.grabbed22(id, C, ry, t, o)  IN THE GIANT'S FINGERS: hips (o.anchor 'hips' | 'torso') at C, facing ry; o.arms 'up' (clear of
//                                  the two-finger loop, default) | 'limp' | 'reach'; o.kick 0..1 (forward-biased kicks, never back
//                                  into the palm); o.heldLeg 'L' keeps that leg still (Daniel holds it). Declares 'air'.
//                                  Returns { ankleL, ankleR } (world points 0.1 above each foot end).
//   SET.ankleHang22(id, held, t, o)  DANIEL HANGING FROM MIA'S ANKLE with BOTH hands: his two arm ends clamp the leg from both
//                                  sides (gap measured, 2-6 mm, never inside), o.slide 0..1 = the grip slips down the leg (24),
//                                  o.leg 'LegL', o.ry (his heading), pendulum swing o.swing. qaAllow22 + 'air'. Returns { gap }.
//   SET.sobArms22(id, t, o)         ON TOP OF ANY POSE: both hands over the face (8 cm in front, walked out until the arms clear the
//                                  head), shoulders heaving, head down; face 'sob'. Returns { clash }.
//   SET.lieOn22(id, P, N, dir, t, o)  LYING ON A TILTED SURFACE (the awning canvas: P a point on it, N its normal): the whole body's
//                                  lowest point along -N at +5 mm (o.lift = extra height, the bounce); o.face. Declares 'lie'.
//   SET.fallHug22(a, b, C, ry, t, o)  MID-AIR HUG (30): a hugs b, both centred on C, a slow tumble o.tumble; qaAllow22 + 'air'.
//   SET.bounce22(dt, h)             the awning BOING height (>= 0) dt s after the first contact: two decaying hops, 0 at contacts.
//   SET.scratch22(id, S, t, o)      SCRATCHING THE STONE (31): facing the stone face S = { p (the DOWN point), n (out of the face) },
//                                  the right arm end ON the face (0-12 mm, solved), scraping +-4 cm along the face at 5 Hz, the left
//                                  hand flat on the face, feet on o.gy. o.scrape 0..1. Returns { gapR, gapL }.
//   SET.yawnWave22(id, p, ry, t, o) THE MAYOR YAWNING + waving it off (32): left hand at the mouth, the right forearm flicking.
//   SET.tapFreeze22(id, p, ry, t, tTap, o)  frozen stiff after the tap (shoulders up, arms rigid, a tremble), 'huge'.
//   SET.confess22(id, p, ry, t, o)  "OKAY! GRANDPA PAINTED IT!" (33): hands up, trembling, leaning back, 'shriek'.
//   SET.nightcap22(on)              the Mayor's nightcap this frame (reset off every frame).
//   SET.thumbsUp22(id, arm)         after a pose: a thumbs-up hand on that arm (cast17/21 fingered hands).
//   SET.leanOut22(id, sill, t, o)   LEANING OUT OF A WINDOW (14): sill = { p (sill top, inner edge, world), n (out) }; feet on o.floorY,
//                                  the belly ON the sill (bend solved), o.thumb (right thumbs-up out through the opening, o.winHalf),
//                                  o.box: the CLEAR YOUR DESK box stands ON the sill left of his chest, his left forearm on it.
//                                  Returns { gap, bend, box: { p (bottom centre ON the sill), q, w, d, h } } for the props part.
//   SET.waveLoaf22(id, p, ry, t, o) the beaming baker waving a loaf (7): right arm up-forward waving; returns { grip: { p, q } }.
//   SET.throwBoard22(id, board, p, ry, k, t, o)  THROWING A BOARD onto the bonfire (34): k 0..0.35 hold (hands ON the board edges),
//                                  0.35..0.6 heave, release at 0.6, ballistic to o.to (+ o.apex) with a tumble; the board is
//                                  qaProp / qaHeldBy. o.gy.
//   SET.bedLie22(id, bed, t, o)     LYING IN A REAL BED: bed = { p (mattress top centre), dir (toward the head end), len, w, pillowY,
//                                  pillowLen }; the body ON the mattress (+4 mm), the head on the pillow (head pitch solved),
//                                  o.turn / o.face. Declares 'lie'.
//   SET.blanket22(key, ids, bed, o) a quilted BLANKET draped over those bodies on that bed (heightfield raycast every frame, hems
//                                  hanging over the sides), o.upTo (0.7 of the bed from the foot end), o.color. Returns the mesh.
// =====================================================================================================================================
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
const FACES22 = ['r22_yep', 'r22_fake', 'r22_sob', 'r22_honest', 'r22_whisper', 'r22_flour', 'r22_shriek'];
const SHORT22 = Object.fromEntries(FACES22.map(n => [n.slice(4), n]));
const IMG22 = {};
await Promise.all([...FACES22, ...FACES22.map(n => 'dg_' + n)].map(async n => {
  try { const im = new Image(); im.src = new URL(`../../faces/${n}.png`, import.meta.url).href; await im.decode(); IMG22[n] = im; } catch (e) { console.warn('cast22: face not loaded', n); } }));
let DOG22 = null;
try { DOG22 = await new GLTFLoader().loadAsync(new URL('../../assets/dog.glb', import.meta.url).href); } catch (e) { console.warn('cast22: no dog.glb'); }
export const MOOD22 = {
  dan: { calm: 'friendly', scared: 'fright', realise: 'realise', determined: 'brave', happy: 'happy', honest: 'honest', whisper: 'whisper', narrow: 'narrow', wide: 'huge', asleep: 'closed' },
  mia: { fake: 'fake', brave: 'fake', scared: 'fright', sob: 'sob', happy: 'grin', yep: 'yep', whisper: 'whisper', wide: 'huge', asleep: 'closed', tears: 'tears' },
  mayor: { yawn: 'yawn', shriek: 'shriek', frozen: 'huge', smug: 'happy', shout: 'yell' },
  baker: { beam: 'flour', asleep: 'closed', scared: 'fright' },
  groom: { grin: 'grin', asleep: 'closed' },
  any: { asleep: 'closed', scared: 'fright', happy: 'happy', calm: 'normal' },
};

export function cast22(E) {
  const { THREE, SET, CH, v3, PI } = E;
  const sm = (a, b, x) => { const u = Math.min(1, Math.max(0, (x - a) / (b - a))); return u * u * (3 - 2 * u); };
  const cl = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x)), lerp = (a, b, u) => a + (b - a) * u;
  const ST = id => (CH[id] ? CH[id].sc : 0.407) / (CH.dan ? CH.dan.sc : 0.407);
  const fwdOf = ry => v3(-Math.sin(ry), 0, -Math.cos(ry)), rightOf = ry => v3(Math.cos(ry), 0, -Math.sin(ry));
  const _q = new THREE.Quaternion(), _e = new THREE.Euler();
  const rotJ = (id, k, x, y = 0, z = 0) => { CH[id].P[k].quaternion.premultiply(_q.setFromEuler(_e.set(x, y, z))); };
  const JK = ['Torso', 'Head', 'ArmL', 'ArmR', 'LegL', 'LegR'];
  const zeroJ = id => { const ch = CH[id]; for (const k of JK) { ch.P[k].quaternion.identity(); ch.P[k].position.copy(ch.base[k]); } };
  const hsh = id => ((E.idHash ? E.idHash(id) : 7) % 1000) / 1000;
  const K = { homes: new Map(), rattled: new Set(), snapped: new Map(), cap: false, blankets: {}, dogs: {}, usedDog: new Set(), usedBl: new Set(), openEnds: new Map() };
  SET.K22 = K;

  // ------------------------------------------------------------------------------------------------ faces
  for (const [n, im] of Object.entries(IMG22)) { const t = new THREE.Texture(im); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; t.needsUpdate = true; E.FACES['f_' + n] = t; }
  for (const ch of E.allChars) { const inner = ch.setFace; ch.setFace = k => inner(SHORT22[k] ? 'f_' + (ch.o.glasses ? 'dg_' : '') + SHORT22[k] : k); }
  SET.face22 = (id, mood) => (MOOD22[id] && MOOD22[id][mood]) || MOOD22.any[mood] || mood;
  SET.FRIENDDAD22 = 'groom';

  // ------------------------------------------------------------------------------------------------ measuring
  const visible = n => { for (let x = n; x; x = x.parent) { if (!x.visible) return false; if (x.userData && x.userData.isChar) break; } return true; };
  // the 8 corners of every visible mesh's local bounding box (exact for the R6 blocks, a bit generous for round accessories)
  const meshCorners = (id, filter = null) => { const ch = CH[id]; ch.g.updateMatrixWorld(true); const out = [], parts = new Set(JK.map(k => partMesh(ch, k)));
    ch.g.traverse(n => { if (!n.isMesh || !n.geometry || !visible(n) || (filter && !filter(n))) return; if (n.material && n.material.transparent && n.material.opacity < 0.05) return;
      if (!n.geometry.boundingBox) n.geometry.computeBoundingBox(); const b = n.geometry.boundingBox; if (!isFinite(b.min.x)) return;
      // the six R6 blocks: their box corners (exact); hair, hats, shoes, hands, glasses: their real vertices (a box over-reaches round shapes)
      if (!parts.has(n)) { const P = n.geometry.attributes.position; if (P && P.count) { const st = Math.max(1, Math.floor(P.count / 300)); for (let i = 0; i < P.count; i += st) out.push(v3(P.getX(i), P.getY(i), P.getZ(i)).applyMatrix4(n.matrixWorld)); return; } }
      for (let i = 0; i < 8; i++) out.push(v3(i & 1 ? b.max.x : b.min.x, i & 2 ? b.max.y : b.min.y, i & 4 ? b.max.z : b.min.z).applyMatrix4(n.matrixWorld)); });
    return out; };
  const minAlong = (pts, P, N) => { let m = Infinity; for (const c of pts) m = Math.min(m, c.clone().sub(P).dot(N)); return m; };
  SET.minAlong22 = (id, P, N) => minAlong(meshCorners(id), P, N);
  // a lying body's support distance: the R6 blocks rest ON the surface; soft hair / hoods may press in up to 2.5 cm
  const lowLie = (id, P, N) => { const ch = CH[id], parts = new Set(JK.map(k => partMesh(ch, k)));
    const a = minAlong(meshCorners(id, m => parts.has(m)), P, N), b = minAlong(meshCorners(id, m => !parts.has(m)), P, N); return Math.min(a, b + 0.025); };
  SET.lowLie22 = lowLie;
  const partMesh = (ch, k) => k === 'Head' ? ch.P.HeadMesh : (ch.P[k].children.find(n => n.isMesh && !/Accessory/i.test(n.name)) || ch.P[k].children.find(n => n.isMesh));
  const obbMesh = m => SET.obb22(m);
  const pbox = (id, k) => { CH[id].g.updateMatrixWorld(true); return obbMesh(partMesh(CH[id], k)); };
  const sat = (A, Bx) => SET.sat22(A, Bx);
  // an oriented box of any mesh (world)
  const obbOf = m => { m.updateMatrixWorld(true); return obbMesh(m); };
  // distance from point p to an oriented box (0 inside)
  const obbDist = (p, Bx) => { const d = p.clone().sub(Bx.c); let q = 0; for (let k = 0; k < 3; k++) { const x = Math.abs(d.dot(Bx.ax[k])) - Bx.h[k]; if (x > 0) q += x * x; } return Math.sqrt(q); };
  SET.obbDist22 = obbDist;
  const bodyH = id => (SET.bodyH ? SET.bodyH(id) : 2.2 * ST(id));
  const place = (id, P, q) => { const g = CH[id].g; g.position.copy(P); g.quaternion.copy(q); g.updateMatrixWorld(true); };
  // rotate a character rigidly about a world pivot
  const rotAbout = (id, pivot, q) => { const g = CH[id].g; g.position.sub(pivot).applyQuaternion(q).add(pivot); g.quaternion.premultiply(q); g.updateMatrixWorld(true); };
  // E.S sets only rotation.y: a tilt left on the group by an earlier pose in the SAME frame (ankleHang22's swing, fallHug22's
  // tumble, a lying / strapped pose) leaked into the next E.S call. SET.mix22 (pose A, then pose B) and any helper called twice per
  // frame then got a different body every other call (review22_1: Daniel on the ankle alternated 0.135 / -0.151 m vs the fingers
  // between two consecutive calls). Zero the tilt first: E.S is now a pure function of its arguments (the per-frame reset already
  // zeroes it, so single calls render exactly as before).
  if (SET.FIX22 !== false && !E.S.__tilt22) { const S0 = E.S; E.S = (id, pos, ry = 0, p = {}) => { const ch = CH[id]; if (ch) { ch.g.rotation.set(0, ch.g.rotation.y, 0); } return S0(id, pos, ry, p); }; E.S.__tilt22 = true; }

  // ------------------------------------------------------------------------------------------------ per-frame reset
  const qr0 = SET.qaReset22;
  SET.qaReset22 = () => { qr0();
    for (const m of K.squashed) { const P = m.geometry.attributes.position; P.array.set(m.userData.sq0); P.needsUpdate = true; m.geometry.computeBoundingBox(); m.geometry.computeBoundingSphere(); } K.squashed.clear();
    for (const B of K.rattled) { const h = K.homes.get(B); if (h) { B.position.copy(h.p); B.quaternion.copy(h.q); } } K.rattled.clear();
    for (const [B, v] of K.snapped) { if (B.userData.o) B.userData.o.snapped = v; } K.snapped.clear();
    K.cap = false; if (K.capObj) K.capObj.visible = false; if (K.mayorHat) K.mayorHat.forEach(m => m.visible = true);
    for (const k in K.blankets) K.blankets[k].visible = false; for (const k in K.dogs) K.dogs[k].root.visible = false; };

  // an arm aimed (absolute x forward-swing, z side) at the clash-free angle pair whose end is nearest the target: a grid over
  // xs x zs (z mirrored for ArmL), checked against the torso / head / the other arm with the cast22 limb test. Pure.
  const ARMPAIRS = { ArmL: [['ArmL', 'Torso'], ['ArmL', 'Head'], ['ArmL', 'ArmR']], ArmR: [['ArmR', 'Torso'], ['ArmR', 'Head'], ['ArmL', 'ArmR']] };
  const armClash = (id, arm, o = {}) => { const tT = o.tolTorso ?? 0.025 * ST(id), tH = o.tol ?? 0.02;   // inside the QA limb tolerance (0.03 x size): no autofix ever needed
    return SET.limbClash22(id, { pairs: [[arm, 'Torso']], tol: tT }).concat(SET.limbClash22(id, { pairs: [[arm, 'Head'], ['ArmL', 'ArmR']], tol: tH })); };
  SET.armClash22 = armClash;
  SET.armTo22 = (id, arm, X, o = {}) => { const sg = arm === 'ArmL' ? 1 : -1, xs = o.xs || [0.6, 3.0], zs = o.zs || [-0.9, 0.9], n = o.n || 13; let best = null;   // aim z: ArmR z>0 / ArmL z<0 = out, so z (here) > 0 = INWARD
    for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) { const x = lerp(xs[0], xs[1], i / (n - 1)), z = lerp(zs[0], zs[1], j / (n - 1));
      SET.aim(id, arm, x, 0, sg * z); CH[id].g.updateMatrixWorld(true);
      const c = armClash(id, arm, o); if (c.length) continue; const d = SET.hand(id, arm).distanceTo(X);
      if (!best || d < best.d) best = { x, z, d }; }
    if (!best) { SET.aim(id, arm, 0.1, 0, -sg * 0.25); return { d: null }; }
    // refine around the best cell
    const dx = (xs[1] - xs[0]) / (n - 1), dz = (zs[1] - zs[0]) / (n - 1);
    for (let i = -2; i <= 2; i++) for (let j = -2; j <= 2; j++) { const x = best.x + i * dx / 3, z = best.z + j * dz / 3; SET.aim(id, arm, x, 0, sg * z); CH[id].g.updateMatrixWorld(true);
      if (armClash(id, arm, o).length) continue; const d = SET.hand(id, arm).distanceTo(X); if (d < best.d) best = { x, z, d }; }
    SET.aim(id, arm, best.x, 0, sg * best.z); CH[id].g.updateMatrixWorld(true); return { d: +best.d.toFixed(3), x: +best.x.toFixed(2), z: +best.z.toFixed(2) }; };
  // a plane fitted to a surface by 3 raycasts down round (x, z): { P, N } (the awning canvas, a roof, a slope)
  SET.planeAt22 = (objs, x, z, r = 0.3, yTop = 100) => { const rc = new THREE.Raycaster(), ms = []; [].concat(objs).forEach(o => o.traverse(n => { if (n.isMesh) ms.push(n); }));
    const hit = (a, b) => { rc.set(v3(a, yTop, b), v3(0, -1, 0)); const h = rc.intersectObjects(ms, false)[0]; return h ? h.point : null; };
    const A = hit(x, z), Bp = hit(x + r, z), C = hit(x, z + r); if (!A || !Bp || !C) return A ? { P: A, N: v3(0, 1, 0) } : null;
    const N = v3().crossVectors(C.clone().sub(A), Bp.clone().sub(A)).normalize(); if (N.y < 0) N.negate(); return { P: A, N }; };

  SET.gyOn22 = (objs, fb = SET.gy) => { const ms = []; [].concat(objs).forEach(o => o && o.traverse(n => { if (n.isMesh && n.visible) ms.push(n); })); const rc = new THREE.Raycaster();
    return (x, z) => { rc.set(v3(x, 50, z), v3(0, -1, 0)); const h = rc.intersectObjects(ms, false)[0]; const g = fb(x, z); return h ? Math.max(g, h.point.y) : g; }; };

  // ================================================================================================ 1. STRAPPED TO A BOARD
  const boardOf = B => { if (B.userData.parts22) return B.userData.parts22; let plank = null, foot = null, pa = 0;
    for (const n of B.children) { if (!n.isMesh || !n.geometry) continue; n.geometry.computeBoundingBox(); const s = n.geometry.boundingBox.getSize(v3());
      if (s.x * s.y > pa && s.z < 0.2) { pa = s.x * s.y; plank = n; }
      if (s.z > 0.2 && s.y < 0.15 && (!foot || s.x > foot.geometry.boundingBox.getSize(v3()).x)) foot = n; }
    const o = B.userData.o || {}; const r = { plank, foot, w: o.w ?? 0.8, h: o.h ?? 2.1, footTop: o.foot ?? B.userData.footTop ?? 0.14,
      footFront: foot ? foot.position.z + foot.geometry.boundingBox.max.z : 0.22 };
    B.userData.parts22 = r; return r; };
  SET.boardOf22 = boardOf;
  // SOFT BACKS: a hood, a hair bun, a bow, a nightcap pressed flat against a board (k 0..1): every accessory vertex further than
  // d0 behind its block's back face (torso / head, local +Z) is pushed in to d0. The original vertices are kept and restored by the
  // per-frame reset, so this is a pure function of k. Geometry is cloned per mesh on first use (never shared with another person).
  K.squashed = new Set();
  const squashBack = (id, k = 1, d0 = 0.012) => { const ch = CH[id]; if (!ch || !(k > 0)) return; ch.g.updateMatrixWorld(true);
    for (const [jk, blk] of [['Torso', partMesh(ch, 'Torso')], ['Head', ch.P.HeadMesh]]) { const J = ch.P[jk]; if (!blk) continue; blk.geometry.computeBoundingBox();
      const jInv = new THREE.Matrix4().copy(J.matrixWorld).invert(), bb = blk.geometry.boundingBox.clone().applyMatrix4(new THREE.Matrix4().multiplyMatrices(jInv, blk.matrixWorld)), back = bb.max.z;
      const sc = J.getWorldScale(v3()).z || 1, d = d0 / sc;
      J.traverse(m => { if (!m.isMesh || m === blk || JK.some(q => partMesh(ch, q) === m)) return;   // hidden ones too: the cast layers dress some of them after the shot if (jk === 'Torso' && isDesc(m, ch.P.Head)) return;
        const M = new THREE.Matrix4().multiplyMatrices(jInv, m.matrixWorld), Mi = M.clone().invert();
        if (!m.userData.sq0) { m.geometry = m.geometry.clone(); m.userData.sq0 = m.geometry.attributes.position.array.slice(); }
        const P = m.geometry.attributes.position, A0 = m.userData.sq0, q = v3(); let ch2 = false;
        for (let i = 0; i < P.count; i++) { q.set(A0[3 * i], A0[3 * i + 1], A0[3 * i + 2]).applyMatrix4(M); if (q.z > back + d) { q.z = lerp(q.z, back + d, k); q.applyMatrix4(Mi); P.setXYZ(i, q.x, q.y, q.z); ch2 = true; } }
        if (ch2) { P.needsUpdate = true; m.geometry.computeBoundingBox(); m.geometry.computeBoundingSphere(); K.squashed.add(m); } }); } };
  SET.squashBack22 = squashBack;
  // the R6 head block is deeper than the torso and sticks out behind it: against a flat board the head would touch and hold the whole
  // back ~4 cm off. Sleeping on a board the neck settles the head FORWARD until its back is flush with the torso's back (a few cm, not
  // visible from the front or the side), so the torso rests on the plank. Pure: the Head joint returns to its rest at the per-frame reset.
  const headFlush = (id, extra = 0.004) => { const ch = CH[id], H = ch.P.Head, Tm = partMesh(ch, 'Torso'), Hm = ch.P.HeadMesh; if (!Tm || !Hm) return 0; ch.g.updateMatrixWorld(true);
    const inv = new THREE.Matrix4().copy(ch.P.Torso.matrixWorld).invert(), bz = m => { m.geometry.computeBoundingBox(); return m.geometry.boundingBox.clone().applyMatrix4(new THREE.Matrix4().multiplyMatrices(inv, m.matrixWorld)).max.z; };
    const sc = ch.P.Torso.getWorldScale(v3()).z || 1, d = bz(Hm) - bz(Tm) + extra / sc; if (!(d > 0)) return 0;
    H.position.addScaledVector(v3(0, 0, -1), d); ch.g.updateMatrixWorld(true); return d * sc; };
  SET.headFlush22 = headFlush;
  const rattle = (B, t, k) => { if (!K.rattled.has(B)) K.homes.set(B, { p: B.position.clone(), q: B.quaternion.clone() }); K.rattled.add(B);
    const h = K.homes.get(B); B.position.copy(h.p); B.quaternion.copy(h.q); if (!(k > 0)) return;
    const f = t * 2 * PI * 6, x = v3(1, 0, 0).applyQuaternion(h.q);
    B.position.addScaledVector(x, 0.003 * k * Math.sin(f)); B.quaternion.multiply(_q.setFromEuler(_e.set(0, 0, 0.004 * k * Math.sin(f * 1.31 + 1.2)))); };
  // the board joints: arms hanging at the sides (a touch out + forward: inside the straps), legs together, head tilted on the pillow
  const boardJoints = (id, t, o) => { const ch = CH[id], ph = hsh(id) * 6, br = Math.sin(t * 1.7 + ph), aw = cl(o.awake ?? 0);
    zeroJ(id);
    SET.aim(id, 'ArmL', 0.03, 0, -0.04); SET.aim(id, 'ArmR', 0.03, 0, 0.04);
    SET.aim(id, 'LegL', 0, 0, -0.012); SET.aim(id, 'LegR', 0, 0, 0.012);
    rotJ(id, 'Torso', 0.006 * br);
    const side = o.tiltSide ?? (hsh(id) > 0.5 ? 1 : -1);
    const roll = (1 - aw) * 0.13 * side + 0.01 * br * (1 - aw), pitch = -(1 - aw) * 0.09 + (o.headPitch ?? 0) * aw;
    rotJ(id, 'Head', pitch, (o.headYaw ?? 0) * aw, roll);
    if (o.tremble > 0) { const k = o.tremble, f = t * 2 * PI * 6 + ph, tr = Math.sin(f), tr2 = Math.sin(f * 1.27 + 0.7);
      rotJ(id, 'Torso', 0, 0, 0.012 * k * tr); rotJ(id, 'Head', 0.02 * k * tr2, 0, 0.022 * k * tr); rotJ(id, 'ArmL', 0.03 * k * tr2, 0, 0); rotJ(id, 'ArmR', -0.03 * k * tr, 0, 0); }
    ch.g.updateMatrixWorld(true); };
  // fallback placement when the props' strapOn22 is not there: back on the plank, heels on the footrest (no straps)
  const placeOnBoard = (id, B, t, face, o) => { const bo = boardOf(B); B.updateWorldMatrix(true, true);
    const q = B.getWorldQuaternion(new THREE.Quaternion()), ry = new THREE.Euler().setFromQuaternion(q, 'YXZ').y;
    E.S(id, B.localToWorld(v3(0, bo.footTop, 0.25)), ry + PI, { t, face, calm: true });
    const inv = new THREE.Matrix4().copy(B.matrixWorld).invert(), pts = meshCorners(id).map(p => p.applyMatrix4(inv));
    const tb = meshCorners(id, n => n === partMesh(CH[id], 'Torso')).map(p => p.applyMatrix4(inv));
    const dz = 0.006 - Math.min(...tb.map(p => p.z)), dy = bo.footTop + 0.004 - Math.min(...pts.map(p => p.y));
    CH[id].g.position.add(B.localToWorld(v3(0, dy, dz)).sub(B.localToWorld(v3(0, 0, 0)))); CH[id].g.updateMatrixWorld(true); return { gapBack: 0.006, gapFeet: 0.004 }; };
  SET.sleepOn22 = (id, B, t, o = {}) => { const ch = CH[id]; if (!ch || !B) return null;
    rattle(B, t, o.rattle || 0); B.updateWorldMatrix(true, true);
    const aw = cl(o.awake ?? 0), face = o.face ?? (aw > 0.5 ? 'normal' : 'closed');
    // the awake look, solved in the board frame before the body is placed (the head ~ 0.86 of the body up, 0.3 off the plank)
    let yaw = 0, pitch = 0;
    if (o.lookAt) { const hp = B.localToWorld(v3(0, boardOf(B).footTop + 0.86 * bodyH(id), 0.3)), d = o.lookAt.clone().sub(hp);
      const q = B.getWorldQuaternion(new THREE.Quaternion()).multiply(_q.setFromEuler(_e.set(0, PI, 0))).invert(); d.applyQuaternion(q);   // body local (faces -Z)
      yaw = cl(Math.atan2(-d.x, -d.z), -0.45, 0.45); pitch = cl(Math.atan2(d.y, Math.hypot(d.x, d.z)), -0.35, 0.35); }
    if (o.headYaw !== undefined) yaw = cl(o.headYaw, -0.45, 0.45);
    const jo = { ...o, awake: aw, headYaw: yaw, headPitch: pitch };
    const S0 = E.S; let r;
    E.S = (i2, p, ry, opt = {}) => { const c = S0(i2, p, ry, { ...opt, face }); if (i2 === id) { boardJoints(id, t, jo); headFlush(id); squashBack(id, o.squash ?? 1, 0.004); } return c; };
    try { r = SET.strapOn22 ? SET.strapOn22(id, B, t, { ...o, face }) : placeOnBoard(id, B, t, face, o); } finally { E.S = S0; }
    // the props' placement uses loose (axis-aligned, rotated) boxes: re-seat the body on the plank by its real vertices (the torso
    // block's corners + every other vertex), so the back rests ON the plank (6 mm) and not on an over-wide box of the hair
    { B.updateWorldMatrix(true, true); const Nb = v3(0, 0, 1).applyQuaternion(B.getWorldQuaternion(new THREE.Quaternion())), P0 = B.localToWorld(v3(0, 0, 0));
      const plank = boardOf(B).plankFront ?? 0, lo = minAlong(meshCorners(id), P0.clone().addScaledVector(Nb, plank), Nb);
      if (lo > 0.008 && lo < 0.12) { ch.g.position.addScaledVector(Nb, 0.006 - lo); ch.g.updateMatrixWorld(true); } r = { ...(r || {}), reseat: +lo.toFixed(3) }; }
    ch.setFace(face);
    SET.qaState22(id, 'back', B);
    return { ch, ...(r || {}) }; };
  // the lower straps OPEN (line 11): every band after the chest band loses its front + buckle, two leather ends hang from the edges
  const openLower = (B) => { const S = B.userData.straps || []; const sm2 = B.userData.sm || new THREE.MeshStandardMaterial({ color: 0x6a3e22, roughness: 0.6 });
    if (!K.openEnds.has(B)) K.openEnds.set(B, []); const pool = K.openEnds.get(B); let n = 0;
    S.forEach((g, i) => { if (i === 0) return; const kids = g.children.slice(); if (kids.length < 5) return;
      const [band, bk, hole, sL, sR] = kids; band.visible = bk.visible = hole.visible = false;
      for (const [s, sg] of [[sL, -1], [sR, 1]]) { let e = pool[n]; if (!e) { e = new THREE.Mesh(new RoundedBoxGeometry(0.03, 0.36, 0.06, 2, 0.008), sm2); e.castShadow = true; e.name = 'strapEnd22'; pool[n] = e; } n++;
        const gp = s.geometry.parameters || { depth: 0.2 }; const front = s.position.z + (gp.depth || 0.2) / 2;
        e.position.set(s.position.x, s.position.y - 0.17, front - 0.03); e.rotation.set(0.1, 0, -0.08 * sg); g.add(e); } }); };

  SET.strapFall22 = (id, B, t, tSnap, o = {}) => { const ch = CH[id]; if (!ch || !B) return null; const dur = o.dur ?? 0.5, u = t - tSnap;
    const bo = B.userData.o || (B.userData.o = {}); if (!K.snapped.has(B)) K.snapped.set(B, !!bo.snapped);
    if (u < 0) { bo.snapped = K.snapped.get(B); const r = SET.sleepOn22(id, B, t, { awake: 1, face: o.face0 ?? 'fright', tremble: o.tremble ?? 0.35, lookAt: o.lookAt }); return { ...r, s: 0, landed: false }; }
    bo.snapped = true;
    // the straps + pillow as at the snap, then the lower bands opened
    SET.sleepOn22(id, B, tSnap, { awake: 1, face: 'fright', lookAt: o.lookAt }); openLower(B);
    B.updateWorldMatrix(true, true); const inv = new THREE.Matrix4().copy(B.matrixWorld).invert(), Bq = B.getWorldQuaternion(new THREE.Quaternion());
    ch.g.updateMatrixWorld(true);
    const p0 = ch.g.position.clone().applyMatrix4(inv), q0 = Bq.clone().invert().multiply(ch.g.quaternion);   // the standing root in the board frame
    const bp = boardOf(B), f = cl(u / dur), s = f * f;
    // limbs (functions of s): arms fly up and drop back, knees up, chin tucked
    const fl = Math.sin(PI * Math.min(1, s * 1.08)), land = u - dur;
    const face = land > -0.06 ? (o.face1 ?? 'huge') : (o.face0 ?? 'fright');
    E.S(id, v3(0, 0, 0), 0, { t, face, calm: true }); zeroJ(id);
    const flop = land > 0 ? 0.12 * Math.exp(-land * 9) * Math.sin(land * 30) : 0;
    SET.aim(id, 'ArmL', 0.18 + 1.9 * fl + flop, 0, -(0.12 + 0.5 * fl)); SET.aim(id, 'ArmR', 0.18 + 1.75 * fl - flop, 0, 0.12 + 0.55 * fl);
    SET.aim(id, 'LegL', 0.42 * fl, 0, -0.03); SET.aim(id, 'LegR', 0.3 * fl, 0, 0.03); rotJ(id, 'Head', -0.22 * fl, 0, 0); squashBack(id, 1);
    // the root: rotate backward (face up) about the board's x axis, then the contacts: lowest point on the support (the footrest top
    // while the heels are still on it, then the floor), the rear on the plank, moving out past the footrest at the end
    const a = -PI / 2 * s, qa = new THREE.Quaternion().setFromAxisAngle(v3(1, 0, 0), a);
    const qb = qa.clone().multiply(q0), pb = p0.clone().applyQuaternion(qa);
    const setRoot = () => { ch.g.position.copy(B.localToWorld(pb.clone())); ch.g.quaternion.copy(Bq).multiply(qb); ch.g.updateMatrixWorld(true); };
    setRoot();
    const local = () => meshCorners(id).map(p => p.applyMatrix4(inv));
    let pts = local();
    const supY = bp.footTop * (1 - sm(0.0, 0.32, s)) + 0.004, zRear = lerp(0.006, bp.footFront + 0.1, sm(0.45, 1, s));
    pb.y += supY - Math.min(...pts.map(p => p.y)); pb.z += zRear - Math.min(...pts.map(p => p.z)); setRoot();
    // never through the footrest (SAT, pushed out along +z) nor the floor
    let push = 0;
    if (bp.foot) for (let it = 0; it < 4; it++) { const FB = obbOf(bp.foot); let d = 0; for (const k of JK) d = Math.max(d, sat(pbox(id, k), FB)); if (d < 0.004) break; pb.z += d + 0.004; push += d; setRoot(); }
    pts = local(); const lo = Math.min(...pts.map(p => p.y)); if (lo < 0.004) { pb.y += 0.004 - lo; setRoot(); }
    if (f >= 1) { const ll = lowLie(id, B.localToWorld(v3(0, 0, 0)), v3(0, 1, 0).applyQuaternion(Bq)); if (ll > 0.004) { pb.y -= ll - 0.004; setRoot(); } }
    if (land > 0 && land < 0.18) { pb.y += 0.03 * Math.sin(PI * land / 0.18); setRoot(); }
    SET.qaState22(id, f < 1 ? 'air' : 'lie', o.floor || null);
    return { ch, s, landed: f >= 1, push: +push.toFixed(3) }; };

  // ================================================================================================ 2. LYING
  SET.floorLie22 = (id, c, dir, t, o = {}) => { const y = o.y ?? c.y; dir = dir.clone().setY(0).normalize();
    const face = o.face ?? 'normal'; const ch = SET.lieAlong(id, c.clone().setY(y + 0.6 * ST(id)), dir, t, { face }); ch.setFace(face);
    zeroJ(id); const br = (o.breath ?? 1) * Math.sin(t * 1.6 + hsh(id) * 5);
    SET.aim(id, 'ArmL', 0.06, 0, -0.1); SET.aim(id, 'ArmR', 0.06, 0, 0.1); SET.aim(id, 'LegL', 0, 0, -0.03); SET.aim(id, 'LegR', 0, 0, 0.04);
    rotJ(id, 'Torso', 0.01 * br);
    let turn = o.turn ?? 0; if (o.lookAt) { ch.g.updateMatrixWorld(true); const d = o.lookAt.clone().sub(ch.P.HeadMesh.getWorldPosition(v3())); const ql = ch.g.getWorldQuaternion(new THREE.Quaternion()).invert(); d.applyQuaternion(ql); turn = Math.atan2(-d.x, -d.z); }
    rotJ(id, 'Head', o.nod ?? 0, cl(turn, -0.5, 0.5), 0);
    if (o.arms) o.arms(id);
    squashBack(id, o.squash ?? 1); ch.g.updateMatrixWorld(true); const lo = lowLie(id, v3(0, y, 0), v3(0, 1, 0)); ch.g.position.y += 0.004 - lo; ch.g.updateMatrixWorld(true);
    SET.qaState22(id, 'lie', o.surf || null); return ch; };
  SET.lieOn22 = (id, P, N, dir, t, o = {}) => { N = N.clone().normalize(); const d = dir.clone().addScaledVector(N, -dir.dot(N)).normalize();
    const face = o.face ?? 'fright'; const ch = E.S(id, v3(0, 0, 0), 0, { t, lie: 1, face, calm: true }); ch.setFace(face); zeroJ(id);
    SET.aim(id, 'ArmL', 0.08 + (o.armUp ?? 0), 0, -0.14); SET.aim(id, 'ArmR', 0.08 + (o.armUp ?? 0), 0, 0.14); SET.aim(id, 'LegL', o.knee ?? 0, 0, -0.04); SET.aim(id, 'LegR', (o.knee ?? 0) * 0.6, 0, 0.05);
    rotJ(id, 'Head', 0, cl(o.turn ?? 0, -0.5, 0.5), 0); squashBack(id, o.squash ?? 1);
    const Z = N.clone().negate(), X = v3().crossVectors(d, Z);
    ch.g.rotation.set(0, 0, 0); ch.g.quaternion.setFromRotationMatrix(new THREE.Matrix4().makeBasis(X, d, Z)); ch.g.position.set(0, 0, 0); ch.g.updateMatrixWorld(true);
    const tc = ch.P.Torso.getWorldPosition(v3()); ch.g.position.copy(P).sub(tc); ch.g.updateMatrixWorld(true);
    const lo = lowLie(id, P, N); ch.g.position.addScaledVector(N, 0.005 + (o.lift ?? 0) - lo); ch.g.updateMatrixWorld(true);
    SET.qaState22(id, (o.lift ?? 0) > 0.03 ? 'air' : 'lie', o.surf || null); return ch; };
  SET.bounce22 = (dt, h = 0.45) => { if (dt <= 0) return 0; const T1 = 0.42, T2 = 0.26, T3 = 0.14;
    if (dt < T1) return h * Math.sin(PI * dt / T1); if (dt < T1 + T2) return 0.35 * h * Math.sin(PI * (dt - T1) / T2); if (dt < T1 + T2 + T3) return 0.1 * h * Math.sin(PI * (dt - T1 - T2) / T3); return 0; };

  // ================================================================================================ 3. GRABBED / DANGLING
  SET.grabbed22 = (id, C, ry, t, o = {}) => { const face = o.face ?? 'fright'; const ch = E.S(id, v3(0, 0, 0), ry, { t, face, calm: true }); ch.setFace(face); zeroJ(id);
    const ph = hsh(id) * 6, k = o.kick ?? 0.6, f = t * 2 * PI * 1.9 + ph, arms = o.arms ?? 'up', wob = Math.sin(t * 2.3 + ph);
    // arms up in a slight V OUTWARD (ArmL z < 0 = out): the old +0.2 tipped both arms inward over the head and into the own torso
    // block (limbClash22 0.036: the arm net fired on every held frame, review22_1); z -0.2..0.1 measured clear for x 2.69..2.98
    if (arms === 'up') { SET.aim(id, 'ArmL', PI - 0.16 + 0.05 * wob, 0, -0.03); SET.aim(id, 'ArmR', PI - 0.16 - 0.05 * wob, 0, 0.03); }
    else if (arms === 'limp') { SET.aim(id, 'ArmL', 0.12, 0, -0.22); SET.aim(id, 'ArmR', 0.12, 0, 0.22); }
    else if (arms === 'reach') { SET.aim(id, 'ArmL', 0.9 + 0.1 * wob, 0, -0.15); SET.aim(id, 'ArmR', 0.9 - 0.1 * wob, 0, 0.15); }
    else if (typeof arms === 'function') arms(id, t);
    const kl = o.heldLeg === 'L' ? 0 : k, kr = o.heldLeg === 'R' ? 0 : k;
    SET.aim(id, 'LegL', 0.12 + kl * (0.18 + 0.2 * Math.sin(f)), 0, -0.05); SET.aim(id, 'LegR', 0.08 + kr * (0.18 + 0.2 * Math.sin(f + PI)), 0, 0.05);
    rotJ(id, 'Head', o.headX ?? 0.1, 0, 0.05 * wob);
    if (o.tilt) ch.g.quaternion.multiply(_q.setFromEuler(_e.set(o.tilt, 0, 0)));
    ch.g.updateMatrixWorld(true);
    const TB = pbox(id, 'Torso'), up = v3(0, 1, 0).applyQuaternion(CH[id].P.Torso.getWorldQuaternion(new THREE.Quaternion()));
    const hh = TB.ax.reduce((m, a, i) => m + Math.abs(a.dot(up)) * TB.h[i], 0);
    const anchor = (o.anchor ?? 'hips') === 'hips' ? TB.c.clone().addScaledVector(up, -hh) : TB.c.clone();
    ch.g.position.add(C.clone().sub(anchor)); ch.g.updateMatrixWorld(true);
    SET.qaState22(id, 'air');
    const ank = kk => { const L = pbox(id, kk); let best = null; for (let i = 0; i < 3; i++) for (const sg of [-1, 1]) { const q = L.c.clone().addScaledVector(L.ax[i], sg * L.h[i]); if (!best || q.y < best.y) best = q; } return best.lerp(L.c, 0.1 / Math.max(0.1, L.h.reduce((a, b) => Math.max(a, b)))); };
    return { ch, ankleL: ank('LegL'), ankleR: ank('LegR') }; };
  // Daniel hanging from the held leg: his two arm ends clamp it from both sides (his right axis), the grip at o.slide down the leg
  SET.ankleHang22 = (id, held, t, o = {}) => { const leg = o.leg ?? 'LegL', face = o.face ?? 'fright';
    const L = pbox(held, leg); let ia = 0; for (let i = 1; i < 3; i++) if (L.h[i] > L.h[ia]) ia = i;
    const ax = L.ax[ia].clone(); if (ax.y > 0) ax.negate();                       // down the leg, toward the foot end
    const len = 2 * L.h[ia], footEnd = L.c.clone().addScaledVector(ax, L.h[ia]);
    const G = footEnd.clone().addScaledVector(ax, -lerp(0.16, 0.07, cl(o.slide ?? 0)) * len);   // the grip: the ankle, slipping down onto the shoe
    // he hangs on the OUTSIDE of the held leg, facing it: his right axis = her forward, so the two hands clamp the leg front + back
    const tq = CH[held].P.Torso.getWorldQuaternion(new THREE.Quaternion()), Rm = v3(1, 0, 0).applyQuaternion(tq).setY(0).normalize();
    const outside = Rm.clone().multiplyScalar(leg === 'LegL' ? -1 : 1), F = outside.clone().negate();
    const ry = Math.atan2(-F.x, -F.z) + (o.yaw ?? 0), R = rightOf(ry), Fd = fwdOf(ry);
    const ch = E.S(id, v3(0, 0, 0), ry, { t, face, calm: true }); ch.setFace(face); zeroJ(id);
    const ph = hsh(id) * 6, kick = o.kick ?? 0.35, f = t * 2 * PI * 1.6 + ph;
    SET.aim(id, 'LegL', 0.12 + kick * 0.2 * Math.sin(f), 0, -0.05); SET.aim(id, 'LegR', 0.04 + kick * 0.2 * Math.sin(f + PI), 0, 0.05);
    rotJ(id, 'Head', o.headUp ?? 0.35, 0, 0); ch.g.updateMatrixWorld(true);
    const ext = (Bx, d) => Bx.ax.reduce((m, a, i) => m + Math.abs(a.dot(d)) * Bx.h[i], 0);
    const A0 = pbox(id, 'ArmL'), Hd = pbox(id, 'Head');
    const off = ext(L, R) + ext(A0, R) + (o.gripGap ?? 0.004);
    const back = ext(L, Fd) + 0.5 * (Hd.h[0] + Hd.h[2]) + 0.025 + (o.back ?? 0);   // his head beside her shoe, 2.5 cm clear
    // start BELOW the grip (arms up): the shoulder line under G by the arm's reach left after the back offset
    { const L1 = SET.hand(id, 'ArmL').distanceTo(ch.P.ArmL.getWorldPosition(v3())), sm0 = ch.P.ArmL.getWorldPosition(v3()).add(ch.P.ArmR.getWorldPosition(v3())).multiplyScalar(0.5);
      const drop = Math.sqrt(Math.max(0.01, L1 * L1 - back * back - 0.1 * 0.1)); ch.g.position.add(G.clone().addScaledVector(Fd, -back).add(v3(0, -drop, 0)).sub(sm0)); ch.g.updateMatrixWorld(true);
      SET.aim(id, 'ArmL', PI - 0.3, 0, 0.1); SET.aim(id, 'ArmR', PI - 0.3, 0, -0.1); ch.g.updateMatrixWorld(true); }
    const fit = () => { for (let it = 0; it < 6; it++) {
        SET.reach2_0(id, 'ArmL', G.clone().addScaledVector(R, -off)); SET.reach2_0(id, 'ArmR', G.clone().addScaledVector(R, off)); ch.g.updateMatrixWorld(true);
        const hm = SET.hand(id, 'ArmL').add(SET.hand(id, 'ArmR')).multiplyScalar(0.5), sm2 = ch.P.ArmL.getWorldPosition(v3()).add(ch.P.ArmR.getWorldPosition(v3())).multiplyScalar(0.5);
        const dl = G.clone().sub(hm); dl.addScaledVector(Fd, -dl.dot(Fd)); dl.addScaledVector(Fd, G.clone().sub(sm2).dot(Fd) - back);
        ch.g.position.add(dl); ch.g.updateMatrixWorld(true); }
      SET.reach2_0(id, 'ArmL', G.clone().addScaledVector(R, -off)); SET.reach2_0(id, 'ArmR', G.clone().addScaledVector(R, off)); ch.g.updateMatrixWorld(true); };
    fit();
    { let bestL = null; const q0 = ch.P.Torso.quaternion.clone();
      for (const ln of [0, 0.12, -0.12, 0.24, -0.24, 0.36, -0.36]) { ch.P.Torso.quaternion.copy(q0); rotJ(id, 'Torso', ln, 0, 0); ch.g.updateMatrixWorld(true); fit();
        const c = armClash(id, 'ArmL').concat(armClash(id, 'ArmR')).reduce((m, x) => Math.max(m, x.d), 0); if (!bestL || c < bestL.c - 1e-4) bestL = { ln, c }; if (c === 0) break; }
      ch.P.Torso.quaternion.copy(q0); rotJ(id, 'Torso', bestL.ln, 0, 0); ch.g.updateMatrixWorld(true); fit(); }
    // a pendulum about the grip (pure in t), small: the arms stay on the leg
    const sw = (o.swing ?? 1) * 0.05 * Math.sin(t * 2 * PI * 0.55 + ph);
    rotAbout(id, G, new THREE.Quaternion().setFromAxisAngle(R, sw));
    SET.qaAllow22(id, held, { parts: ['ArmL', 'ArmR', 'LegL', 'LegR'], tol: 0.03 }); SET.qaState22(id, 'air');
    const LL = pbox(held, leg), LR = pbox(held, leg === 'LegL' ? 'LegR' : 'LegL');
    const pen = Math.max(sat(pbox(id, 'ArmL'), LL), sat(pbox(id, 'ArmR'), LL), sat(pbox(id, 'ArmL'), LR), sat(pbox(id, 'ArmR'), LR));
    const hc = Math.max(sat(pbox(id, 'Head'), LL), sat(pbox(id, 'Head'), LR));
    const hE = SET.hand(id, 'ArmL').distanceTo(G.clone().addScaledVector(R, -off)) + SET.hand(id, 'ArmR').distanceTo(G.clone().addScaledVector(R, off));
    return { ch, gap: +(off - ext(L, R) - ext(A0, R)).toFixed(4), pen: +pen.toFixed(4), headLeg: +hc.toFixed(3), back: +back.toFixed(3), handErr: +hE.toFixed(3), G }; };

  // ================================================================================================ 4. SOBBING (hands over the face)
  SET.sobArms22 = (id, t, o = {}) => { const ch = CH[id], ph = hsh(id) * 6, hv = Math.max(0, Math.sin(t * 2 * PI * 1.7 + ph));
    rotJ(id, 'Torso', -0.12 - 0.05 * hv, 0, 0); rotJ(id, 'Head', -0.3 - 0.05 * hv, 0, 0);
    if (o.face !== false) ch.setFace(o.face ?? 'sob');
    ch.g.updateMatrixWorld(true);
    const H = pbox(id, 'Head'), hq = ch.P.HeadMesh.getWorldQuaternion(new THREE.Quaternion()), F = v3(0, 0, -1).applyQuaternion(hq), R = v3(1, 0, 0).applyQuaternion(hq), U = v3(0, 1, 0).applyQuaternion(hq);
    const hd = H.ax.reduce((m, a, i) => m + Math.abs(a.dot(F)) * H.h[i], 0), s = ST(id);
    let fw = hd + (o.gap ?? 0.08) * s, clash = [], rL = null, rR = null;
    for (let it = 0; it < 4; it++) { const C = H.c.clone().addScaledVector(F, fw).addScaledVector(U, 0.06 * s);
      rL = SET.armTo22(id, 'ArmL', C.clone().addScaledVector(R, -0.1 * s), { xs: [1.5, 3.1], zs: [-0.2, 0.7], n: 13 });
      rR = SET.armTo22(id, 'ArmR', C.clone().addScaledVector(R, 0.1 * s), { xs: [1.5, 3.1], zs: [-0.2, 0.7], n: 13 });
      clash = armClash(id, 'ArmL').concat(armClash(id, 'ArmR')); if (!clash.length) break; fw += 0.03 * s; }
    return { ch, clash, fw: +fw.toFixed(3), dL: rL && rL.d, dR: rR && rR.d }; };

  // ================================================================================================ 5. MID-AIR HUG
  SET.fallHug22 = (a, b, C, ry, t, o = {}) => { const tmp = v3(0, -500, 0);
    const r = SET.hug(a, b, tmp, ry, t, { lift: o.lift ?? 0.35, bf: o.af ?? 'fright', sf: o.bf ?? 'fright' });
    // their bodies' midpoint -> C, a slow tumble about the lens-facing axis
    const ma = CH[a].P.Torso.getWorldPosition(v3()), mb = CH[b].P.Torso.getWorldPosition(v3()), M = ma.add(mb).multiplyScalar(0.5);
    const q = new THREE.Quaternion().setFromAxisAngle(rightOf(ry), (o.tumble ?? 0.25) * Math.sin(t * 1.3)).multiply(new THREE.Quaternion().setFromAxisAngle(fwdOf(ry), (o.roll ?? 0.12) * Math.sin(t * 0.9 + 1)));
    for (const id of [a, b]) { CH[id].g.position.add(C.clone().sub(M)); CH[id].g.updateMatrixWorld(true); rotAbout(id, C, q); }
    SET.qaAllow22(a, b, { tol: 0.04 }); SET.qaState22(a, 'air'); SET.qaState22(b, 'air');
    return { clash: SET.clash(a, b, { tol: 0.01 }) }; };

  // ================================================================================================ 6. THE STONE: scratching
  // the arm end touching a plane: bisection on the reach depth until the arm block's deepest corner is 0..12 mm off the face
  const armTouch = (id, arm, X, P, N, o = {}) => { const s = ST(id); let lo = -0.25 * s, hi = 0.25 * s, best = null;
    const armPts = () => { const m = partMesh(CH[id], arm); m.updateMatrixWorld(true); if (!m.geometry.boundingBox) m.geometry.computeBoundingBox(); const b = m.geometry.boundingBox, out = [];
      for (let i = 0; i < 8; i++) out.push(v3(i & 1 ? b.max.x : b.min.x, i & 2 ? b.max.y : b.min.y, i & 4 ? b.max.z : b.min.z).applyMatrix4(m.matrixWorld)); return out; };
    for (let n = 0; n < 18; n++) { const m = (lo + hi) / 2; SET.reach2(id, arm, X.clone().addScaledVector(N, m), 3, { free: true }); const g = minAlong(armPts(), P, N);
      best = g; if (g < 0.004) lo = m; else if (g > 0.012) hi = m; else break; }
    return +best.toFixed(4); };
  SET.armTouch22 = armTouch;
  const armPts = (id, arm) => { const m = partMesh(CH[id], arm); m.updateMatrixWorld(true); if (!m.geometry.boundingBox) m.geometry.computeBoundingBox(); const b = m.geometry.boundingBox, out = [];
    for (let i = 0; i < 8; i++) out.push(v3(i & 1 ? b.max.x : b.min.x, i & 2 ? b.max.y : b.min.y, i & 4 ? b.max.z : b.min.z).applyMatrix4(m.matrixWorld)); return out; };
  const armTouchAng = (id, arm, X, P, N, o = {}) => { const sg = arm === 'ArmL' ? 1 : -1, ch = CH[id]; ch.g.updateMatrixWorld(true);
    const sh = ch.P[arm].getWorldPosition(v3()), up = X.y > sh.y; const zs = o.zs || [-0.5, 0.6], nz = o.n || 13; let best = null;
    const gapAt = (x, z) => { SET.aim(id, arm, x, 0, sg * z); ch.g.updateMatrixWorld(true); return minAlong(armPts(id, arm), P, N); };
    const brs = o.fix ? [o.fix.br] : [up, !up], zl = o.fix ? [o.fix.z] : Array.from({ length: nz }, (_, j) => lerp(zs[0], zs[1], j / (nz - 1)));
    for (const br of brs) for (const z of zl) { let a = br ? PI / 2 : 0.15, b = br ? 3.05 : PI / 2;
      // gap(x): up-branch rises with x, low-branch falls with x
      const ga = gapAt(a, z), gb = gapAt(b, z); if ((ga - 0.006) * (gb - 0.006) > 0) continue;
      let x = a; for (let k = 0; k < 18; k++) { x = (a + b) / 2; const g = gapAt(x, z); if ((g > 0.006) === (ga > 0.006)) a = x; else b = x; }
      x = (ga > 0.006) ? a : b; const g = gapAt(x, z); if (g < 0 || g > 0.012) continue;
      if (!o.fix && armClash(id, arm, o).length) continue; const d = SET.hand(id, arm).distanceTo(X); if (!best || d < best.d) best = { x, z, d, g, br }; }
    if (!best) return { gap: null, d: null };
    gapAt(best.x, best.z); return { gap: +best.g.toFixed(4), d: +best.d.toFixed(3), x: best.x, z: best.z, br: best.br }; };
  SET.armTouchAng22 = armTouchAng;
  SET.scratch22 = (id, S, t, o = {}) => { const n = S.n.clone().normalize(), nh = n.clone().setY(0).normalize(), ry = Math.atan2(nh.x, nh.z);   // facing the face (-n)
    const s = ST(id), face = o.face ?? 'brave', gy = o.gy || SET.gy;
    const across = v3().crossVectors(v3(0, 1, 0), nh).normalize();               // along the face, horizontal = his right
    const sw = (o.scrape ?? 1) * Math.sin(t * 2 * PI * 5), X = S.p.clone();
    const side = o.side ?? 0.3 * s, XL = S.p.clone().addScaledVector(across, -0.45 * s).add(v3(0, -0.12 * s, 0));
    const place = dist => { const P0 = S.p.clone().addScaledVector(nh, dist).addScaledVector(across, -side);
      E.S(id, P0.clone().setY(gy(P0.x, P0.z)), ry, { t, face, calm: true, nostance: true }); CH[id].setFace(face); zeroJ(id); SET.groundFeet(id, gy);
      const g0 = minAlong(meshCorners(id, m => m === partMesh(CH[id], 'Torso') || isDesc(m, CH[id].P.Head)), S.p, n); if (g0 < 0.05) { CH[id].g.position.addScaledVector(nh, 0.05 - g0); CH[id].g.updateMatrixWorld(true); }
      rotJ(id, 'Head', 0.08, 0.15, 0); CH[id].g.updateMatrixWorld(true); };
    let best = null;
    for (let k = 0; k <= 10; k++) { const dist = (o.dist ?? 0.35 + 0.06 * k) * s; place(dist); const r = armTouchAng(id, 'ArmR', X, S.p, n, { n: 9 });
      if (r.gap !== null && (!best || r.d < best.d)) best = { dist, d: r.d }; if (o.dist !== undefined) break; }
    let gapR = null, gapL = null, clash = [];
    if (best) { place(best.dist); const r0 = armTouchAng(id, 'ArmR', X, S.p, n); gapR = r0.gap;
      if (r0.gap !== null && sw) { const r1 = armTouchAng(id, 'ArmR', X, S.p, n, { fix: { br: r0.br, z: r0.z + 0.07 * sw } }); if (r1.gap !== null && !armClash(id, 'ArmR').length) gapR = r1.gap; else armTouchAng(id, 'ArmR', X, S.p, n, { fix: { br: r0.br, z: r0.z } }); }
      if (o.leftHand === false) SET.aim(id, 'ArmL', 0.1, 0, -0.12); else { gapL = armTouchAng(id, 'ArmL', XL, S.p, n).gap; if (gapL === null) SET.armTo22(id, 'ArmL', XL, { xs: [0.2, 1.6], zs: [-0.4, 0.4], n: 9 }); } }
    clash = armClash(id, 'ArmL').concat(armClash(id, 'ArmR'));
    SET.qaState22(id, 'feet');
    return { ch: CH[id], gapR, gapL, clash, dist: best ? +best.dist.toFixed(2) : null, dR: best ? best.d : null }; };

  // ================================================================================================ 7. THE MAYOR
  const still = (id, p, ry, t, face, o = {}) => { const gy = o.gy || SET.gy; const ch = E.S(id, p.clone().setY(gy(p.x, p.z)), ry, { t, face, calm: true, nostance: true }); ch.setFace(face); return ch; };
  const ground = (id, o) => SET.groundFeet(id, o.gy || SET.gy);
  SET.yawnWave22 = (id, p, ry, t, o = {}) => { const ch = still(id, p, ry, t, o.face ?? 'yawn', o); const s = ST(id);
    ch.g.updateMatrixWorld(true); const hm = ch.P.HeadMesh, hq = hm.getWorldQuaternion(new THREE.Quaternion());
    rotJ(id, 'Head', 0.18, 0, 0.05); ch.g.updateMatrixWorld(true);
    const Hb = pbox(id, 'Head'), Fh = v3(0, 0, -1).applyQuaternion(hm.getWorldQuaternion(new THREE.Quaternion())), Uh = v3(0, 1, 0).applyQuaternion(hm.getWorldQuaternion(new THREE.Quaternion()));
    const hdF = Hb.ax.reduce((m, a, i) => m + Math.abs(a.dot(Fh)) * Hb.h[i], 0), hdU = Hb.ax.reduce((m, a, i) => m + Math.abs(a.dot(Uh)) * Hb.h[i], 0);
    const mouth = Hb.c.clone().addScaledVector(Fh, hdF + 0.1 * s).addScaledVector(Uh, -0.35 * hdU);
    const fl = Math.sin(t * 2 * PI * 2.2); SET.aim(id, 'ArmR', 1.05, 0, 0.35 + 0.3 * fl);
    const rm = SET.armTo22(id, 'ArmL', mouth, { xs: [1.4, 2.9], zs: [-0.1, 0.9], n: 11 }); rotJ(id, 'Torso', 0.04, -0.06 * fl, 0);
    if (SET.hands) SET.hands(id, 'cup', 'open', {});
    ground(id, o); SET.qaState22(id, 'feet'); ch.yawnD = rm.d; return ch; };
  SET.tapFreeze22 = (id, p, ry, t, tTap, o = {}) => { const k = SET.ramp22(t, tTap, 0.25), ch = still(id, p, ry, t, k > 0.5 ? (o.face ?? 'huge') : (o.face0 ?? 'yawn'), o);
    zeroJ(id); const tr = k * Math.sin(t * 2 * PI * 9) * 0.015;
    SET.aim(id, 'ArmL', 0.04, 0, -(0.06 + 0.1 * k)); SET.aim(id, 'ArmR', 0.04, 0, 0.06 + 0.1 * k); rotJ(id, 'Torso', 0.04 * k, 0, tr); rotJ(id, 'Head', 0.08 * k, 0, tr * 2);
    ch.g.position.y += 0.03 * k; ch.g.updateMatrixWorld(true); ground(id, o); SET.qaState22(id, 'feet'); return ch; };
  SET.confess22 = (id, p, ry, t, o = {}) => { const ch = still(id, p, ry, t, o.face ?? 'shriek', o); zeroJ(id);
    const j = Math.sin(t * 2 * PI * 7 + 1) * 0.06, j2 = Math.sin(t * 2 * PI * 6.3) * 0.05;
    SET.aim(id, 'ArmL', -0.12, 0, -2.55 - j); SET.aim(id, 'ArmR', -0.12, 0, 2.55 + j2); rotJ(id, 'Torso', 0.08, 0, 0.02 * j); rotJ(id, 'Head', 0.2, 0, j * 0.3);
    SET.aim(id, 'LegL', 0, 0, -0.06); SET.aim(id, 'LegR', 0, 0, 0.06);
    if (SET.hands) SET.hands(id, 'five', 'five');
    ground(id, o); SET.qaState22(id, 'feet'); return ch; };
  // the NIGHTCAP (three.js): a bent striped cone, a fluffy band, a pompom; on the Mayor's Head joint, the top hat hidden
  if (CH.mayor) { const ch = CH.mayor; K.mayorHat = []; ch.g.updateMatrixWorld(true); const hb0 = new THREE.Box3().setFromObject(ch.P.HeadMesh), hh0 = hb0.max.y - hb0.min.y;
    ch.P.Head.traverse(n => { if (!n.isMesh || n === ch.P.HeadMesh) return; const b = new THREE.Box3().setFromObject(n); if (/hat/i.test(n.name) || /HatPivot/i.test(n.parent.name) || /MeshPartAccessory/.test(n.name) || b.min.y > hb0.max.y - 0.25 * hh0) K.mayorHat.push(n); });
    SET.mayorHat22 = K.mayorHat.map(n => n.name);
    const tex = E.canvasTex(64, 256, (g, w, h) => { for (let i = 0; i < 8; i++) { g.fillStyle = i % 2 ? '#f4efe6' : '#c41e2c'; g.fillRect(0, i * h / 8, w, h / 8); } g.fillStyle = 'rgba(0,0,0,0.08)'; for (let y = 0; y < h; y += 4) g.fillRect(0, y, w, 1); });
    const pts = []; for (let i = 0; i <= 12; i++) { const u = i / 12; pts.push(new THREE.Vector2(0.62 * (1 - u) ** 1.15 + 0.015, u * 1.45)); }
    const cone = new THREE.LatheGeometry(pts, 20); const P = cone.attributes.position;
    for (let i = 0; i < P.count; i++) { const y = P.getY(i), u = y / 1.45; P.setX(i, P.getX(i) + 0.55 * u * u); P.setY(i, y - 0.25 * u * u * u); }   // the tip flops to the side
    cone.computeVertexNormals();
    const cap = new THREE.Group(); cap.name = 'Nightcap22';
    const m1 = new THREE.Mesh(cone, new THREE.MeshStandardMaterial({ map: tex, roughness: 0.9 })); m1.castShadow = true; cap.add(m1);
    const fluff = new THREE.MeshStandardMaterial({ color: 0xf6f2ea, roughness: 1 });
    const band = new THREE.Mesh(new THREE.TorusGeometry(0.62, 0.1, 10, 28), fluff); band.rotation.x = PI / 2; band.position.y = 0.04; cap.add(band);
    const pom = new THREE.Mesh(new THREE.IcosahedronGeometry(0.16, 2), fluff); pom.position.set(0.55 + 0.015, 1.45 - 0.25 + 0.04, 0); cap.add(pom);
    ch.g.updateMatrixWorld(true); const hb = new THREE.Box3(); const inv = new THREE.Matrix4().copy(ch.P.Head.matrixWorld).invert();
    hb.copy(new THREE.Box3().setFromObject(ch.P.HeadMesh)).applyMatrix4(inv);
    const sz = hb.getSize(v3()); cap.scale.setScalar(sz.x / 1.3); cap.position.set((hb.min.x + hb.max.x) / 2, hb.max.y - 0.12 * sz.y, (hb.min.z + hb.max.z) / 2 + 0.02 * sz.z); cap.rotation.z = 0.12;
    ch.P.Head.add(cap); ch.g.updateMatrixWorld(true);
    // measured fit: the fluffy band sits on the head (its centre 12 % of the head height below the top), whatever the joint scale
    { const hw = new THREE.Box3().setFromObject(ch.P.HeadMesh), bc = band.getWorldPosition(v3()), ws = ch.P.Head.getWorldScale(v3()).y || 1;
      cap.position.y += (hw.max.y - 0.12 * (hw.max.y - hw.min.y) - bc.y) / ws; ch.g.updateMatrixWorld(true); K.capFit = +(hw.max.y - band.getWorldPosition(v3()).y).toFixed(3); }
    cap.visible = false; K.capObj = cap; }
  // fix list (sets, user-approved): the red / white striped nightcap with its pompom read as a PARTY HAT at dawn (L32-L33). The Mayor
  // keeps his normal TOP HAT there (recognition): SET.nightcap22(on) is kept as a call (acts call it) but never shows the cap now.
  // (SET.nightcap22.force(true) still shows it, for a test only.)
  const capShow = on => { K.cap = !!on; if (K.capObj) K.capObj.visible = K.cap; if (K.mayorHat) K.mayorHat.forEach(m => m.visible = !K.cap); };
  SET.nightcap22 = () => capShow(false); SET.nightcap22.force = capShow;

  // ================================================================================================ 8. THE FRIEND'S DAD (groom)
  if (CH.groom) { const ch = CH.groom; ch.P.Torso.traverse(n => { if (/bowtie|bouton/i.test(n.name)) n.visible = false; });
    // the loosened tie: knot pulled down + askew, a tapered blade (striped), just in front of the shirt (raycast at rest)
    ch.g.updateMatrixWorld(true); const T = ch.P.Torso, tm = partMesh(ch, 'Torso'); tm.geometry.computeBoundingBox(); const tb = tm.geometry.boundingBox.clone().applyMatrix4(tm.matrix);
    const tex = E.canvasTex(64, 256, (g, w, h) => { g.fillStyle = '#b8202a'; g.fillRect(0, 0, w, h); g.strokeStyle = '#e8c040'; g.lineWidth = 6; for (let y = -w; y < h + w; y += 34) { g.beginPath(); g.moveTo(0, y); g.lineTo(w, y + w); g.stroke(); } });
    const tm2 = new THREE.MeshStandardMaterial({ map: tex, roughness: 0.55 });
    const sh = new THREE.Shape(); sh.moveTo(-0.07, 0); sh.lineTo(0.07, 0); sh.lineTo(0.17, -0.95); sh.lineTo(0, -1.1); sh.lineTo(-0.17, -0.95); sh.closePath();
    const blade = new THREE.Mesh(new THREE.ExtrudeGeometry(sh, { depth: 0.04, bevelEnabled: true, bevelThickness: 0.012, bevelSize: 0.012, bevelSegments: 2 }), tm2); blade.castShadow = true;
    const knot = new THREE.Mesh(new RoundedBoxGeometry(0.2, 0.17, 0.09, 2, 0.04), tm2); knot.position.set(0, 0.06, 0.02);
    const tie = new THREE.Group(); tie.name = 'LooseTie22'; tie.add(blade); tie.add(knot);
    // the frontmost surface of everything on the torso in the tie's column
    const rc = new THREE.Raycaster(), meshes = []; T.traverse(n => { if (n.isMesh && visible(n) && n !== knot && n !== blade) meshes.push(n); });
    let zf = tb.min.z; const hgt = tb.max.y - tb.min.y;
    for (let k = 0; k < 6; k++) { const yl = tb.max.y - 0.12 * hgt - k * 0.13 * hgt; const o = T.localToWorld(v3(0.02, yl, tb.min.z - 2)), d = T.localToWorld(v3(0.02, yl, tb.max.z)).sub(o).normalize();
      rc.set(o, d); const h = rc.intersectObjects(meshes, false)[0]; if (h) zf = Math.min(zf, T.worldToLocal(h.point.clone()).z); }
    const s = (tb.max.x - tb.min.x) / 2.0; tie.scale.set(s, s * 0.95, s); tie.position.set(0.05 * s, tb.max.y - 0.2 * hgt, zf - 0.012 - 0.07 * s); tie.rotation.set(0, PI, 0.2);   // the blade's back face toward the shirt
    T.add(tie); K.tie = tie; }
  // a thumbs-up on the fingered hand of that arm (cast17/20/21 hands): fist, thumb straight up out of it
  SET.thumbsUp22 = (id, arm = 'ArmR') => { if (!SET.hands) return false; SET.hands(id, arm === 'ArmL' ? 'fist' : null, arm === 'ArmR' ? 'fist' : null);
    let h = null; CH[id].P[arm].traverse(n => { if (!h && n.userData && n.userData.tb && n.visible) h = n; }); if (!h) return false;
    const sd = h.userData.side || (arm === 'ArmR' ? 1 : -1); h.userData.tb.rotation.set(0.15, 0, -sd * 1.45); h.userData.tj.rotation.set(0, 0, 0); return true; };
  SET.leanOut22 = (id, sill, t, o = {}) => { const n = sill.n.clone().setY(0).normalize(), ry = Math.atan2(-n.x, -n.z), s = ST(id), face = o.face ?? 'grin';   // faces +n (out of the window)
    const floorY = o.floorY ?? (sill.p.y - 1.05 * s), boxW = o.boxW ?? 0.42 * s, wv = Math.sin(t * 2 * PI * 1.1);
    const tpts = () => meshCorners(id, m => m === partMesh(CH[id], 'Torso') || (m.parent === CH[id].P.Torso && !/Tie22/.test(m.parent.name)));
    const wallIn = () => { const Rt = rightOf(ry), c0 = sill.p, half = o.winHalf ?? 9; let over = 0; for (const p of meshCorners(id)) { const lat = Math.abs(p.clone().sub(c0).dot(Rt)); const nn = p.clone().sub(c0).dot(n); if (lat > half - 0.01) over = Math.max(over, nn - (o.wallOff ?? 0) + 0.01); else if (p.y < sill.p.y - 0.005) over = Math.max(over, nn + 0.01); }
      if (over > 0) { CH[id].g.position.addScaledVector(n, -over); CH[id].g.updateMatrixWorld(true); } return over; };
    // one bend: stand, bend, slide along n until the torso's front reaches the sill's inner edge, measure the belly over the sill top
    const at = bend => { E.S(id, sill.p.clone().addScaledVector(n, -0.6 * s).setY(floorY), ry, { t, face, calm: true, nostance: true }); zeroJ(id); SET.bend(id, bend);
      rotJ(id, 'Head', 0.2 - bend * 0.6, 0, 0); SET.aim(id, 'ArmL', 2.2, 0, o.winHalf !== undefined ? 0.3 : -0.04); SET.aim(id, 'ArmR', 2.2, 0, o.winHalf !== undefined ? -0.3 : 0.04);   // placeholder: arms up over the sill (never down through the wall) SET.groundFeet(id, () => floorY); CH[id].g.updateMatrixWorld(true);
      for (let it = 0; it < 3; it++) { const P = tpts().filter(p => p.y > sill.p.y - 0.01); const fr = P.length ? Math.max(...P.map(p => p.clone().sub(sill.p).dot(n))) : -1; CH[id].g.position.addScaledVector(n, (o.out ?? 0.12) * s - fr); CH[id].g.updateMatrixWorld(true); }
      // the shoulders / arms wider than the opening stay inside the wall (nothing beside the opening passes the sill's inner edge)
      wallIn();
      const P = tpts().filter(p => p.clone().sub(sill.p).dot(n) > -0.04); return P.length ? Math.min(...P.map(p => p.y)) - sill.p.y : 9; };
    // the bend whose torso rests ON the sill (gap nearest +4 mm, never below 0): a scan, then a local refine. Pure.
    let bend = o.bend; if (bend === undefined) { let best = null; const score = g => (g < 0 ? 10 - g : Math.abs(g - 0.004));
      for (let k = 0; k <= 16; k++) { const b = 0.05 + 0.05 * k, g = at(b), sc = score(g); if (!best || sc < best.sc) best = { b, sc }; }
      for (let k = -4; k <= 4; k++) { const b = cl(best.b + k * 0.0125, 0.05, 0.85), sc = score(at(b)); if (sc < best.sc) best = { b, sc }; }
      bend = best.b; }
    const gap = at(bend); const ch = CH[id]; ch.setFace(face);
    const Rt0 = rightOf(ry), half = o.winHalf ?? 9, bw = boxW, bd2 = o.boxD ?? 0.3 * s, bh = o.boxH ?? 0.26 * s;
    // the box: standing ON the sill top just outside the inner edge, left of his chest (anchor = the box's bottom centre)
    const boxP = sill.p.clone().addScaledVector(n, (o.boxOut ?? 0.06) + bd2 / 2).addScaledVector(Rt0, -(o.boxSide ?? 0.32) * s).add(v3(0, 0.002, 0));
    if (o.thumb !== false) { ch.g.updateMatrixWorld(true);
      const lat = Math.min((o.thumbSide ?? 0.28) * s, Math.max(0, half - 0.25 * s)), X = sill.p.clone().addScaledVector(n, 0.8 * s).add(v3(0, 0.55 * s + 0.04 * wv, 0)).addScaledVector(Rt0, lat);
      SET.armTo22(id, 'ArmR', X, { xs: [0.8, 2.8], zs: [-0.2, 0.9], n: 11 }); SET.thumbsUp22(id, 'ArmR'); }
    if (o.box !== false) SET.armTo22(id, 'ArmL', boxP.clone().add(v3(0, bh + 0.03 * s, 0)).addScaledVector(n, 0.05), { xs: [0.4, 2.2], zs: [-0.2, 0.9], n: 11 });
    ch.g.updateMatrixWorld(true); const pushed = wallIn();
    const box = { p: boxP, q: new THREE.Quaternion().setFromEuler(new THREE.Euler(0, ry, 0)), w: bw, d: bd2, h: bh };
    SET.qaState22(id, 'feet'); return { ch, gap: +gap.toFixed(3), bend: +bend.toFixed(3), pushed: +pushed.toFixed(3), box }; };

  // ================================================================================================ 9. THE BAKER'S LOAF WAVE
  SET.waveLoaf22 = (id, p, ry, t, o = {}) => { const ch = still(id, p, ry, t, o.face ?? 'flour', o); const w = Math.sin(t * 2 * PI * 2.4);
    SET.aim(id, 'ArmR', 1.85 + 0.15 * w, 0, 0.32 + 0.22 * w); SET.aim(id, 'ArmL', 0.25, 0, -0.18); rotJ(id, 'Torso', -0.04, 0.08 * w, 0); rotJ(id, 'Head', 0.08, 0, 0.06 * w);
    if (SET.hands) SET.hands(id, 'open', 'cup'); ground(id, o); SET.qaState22(id, 'feet');
    const J = CH[id].P.ArmR; return { ch, grip: { p: SET.hand(id, 'ArmR'), q: J.getWorldQuaternion(new THREE.Quaternion()) } }; };

  // ================================================================================================ 10. THROWING A BOARD
  SET.throwBoard22 = (id, board, p, ry, k, t, o = {}) => { const s = ST(id), f = fwdOf(ry), R = rightOf(ry), gy = o.gy || SET.gy;
    const bo = board.userData.o || {}; let w = bo.w, h = bo.h; if (!w) { board.updateMatrixWorld(true); const bb = new THREE.Box3().setFromObject(board); w = bb.max.x - bb.min.x; h = bb.max.y - bb.min.y; }
    const face = o.face ?? (k > 0.55 ? 'happy' : 'brave'); const ch = still(id, p, ry, t, face, o); ground(id, o); zeroJ(id); ground(id, o);
    const sh = SET.torsoFrame22(id), chest = sh.c.clone().addScaledVector(sh.U, 0.25 * sh.hh);
    const D = sh.hd + 0.32 * s + 0.12;                                                          // the board 0.32 x s in front of the chest
    const hold = sm(0, 0.35, k), heave = sm(0.35, 0.6, k), fly = cl((k - 0.6) / 0.4);
    // the board's pitch: lean back 0.2 (wind up) -> forward 0.7 (heave) ; its centre lifts with the heave
    const pitch = -0.2 * hold * (1 - heave) + 0.75 * heave, lift = 0.15 * hold + 0.55 * heave * s;
    const C0 = chest.clone().addScaledVector(f, D + 0.25 * heave).add(v3(0, lift, 0));
    const qB = new THREE.Quaternion().setFromEuler(new THREE.Euler(0, ry + PI, 0)).multiply(_q.setFromEuler(_e.set(-pitch, 0, 0)));   // board +z = away from him
    const hp = h * 0.5;
    let C = C0, q = qB;
    if (fly > 0) { const to = o.to || C0.clone().addScaledVector(f, 3).setY(C0.y - 1); const ap = o.apex ?? 1.6; C = C0.clone().lerp(to, fly).add(v3(0, 4 * ap * fly * (1 - fly), 0));
      q = qB.clone().multiply(_q.setFromEuler(_e.set(-(o.spin ?? 1.6) * fly, 0, 0.3 * fly))); }
    const org = C.clone().add(v3(0, -hp, 0).applyQuaternion(q));                                 // the board origin (its bottom centre)
    const par = board.parent; board.position.copy(org); board.quaternion.copy(q);
    if (par) { par.updateMatrixWorld(true); board.position.copy(par.worldToLocal(org.clone())); board.quaternion.premultiply(par.getWorldQuaternion(new THREE.Quaternion()).invert()); }
    board.updateMatrixWorld(true);
    // hands ON the side edges (outside the plank, the arm ends just beside it) until the release; then the follow-through
    const rel = sm(0.58, 0.68, k);
    const edge = sg => board.localToWorld(v3(sg * (w / 2 + 0.12 * s), hp, -0.04));
    const tL = edge(1), tR = edge(-1);
    const ftL = chest.clone().addScaledVector(f, 0.9 * s).addScaledVector(R, -0.35 * s).add(v3(0, 0.55 * s, 0)), ftR = chest.clone().addScaledVector(f, 0.9 * s).addScaledVector(R, 0.35 * s).add(v3(0, 0.55 * s, 0));
    SET.reach2(id, 'ArmL', tL.lerp(ftL, rel)); SET.reach2(id, 'ArmR', tR.lerp(ftR, rel));
    rotJ(id, 'Torso', 0.1 * hold * (1 - heave) - 0.12 * heave, 0, 0); ground(id, o);
    board.userData.qaProp = true; board.userData.qaHeldBy = rel < 0.5 ? id : null;
    SET.qaState22(id, 'feet'); return { ch, released: rel >= 0.5 }; };

  // ================================================================================================ 11. IN A REAL BED + THE BLANKET
  SET.bedLie22 = (id, bed, t, o = {}) => { const dir = bed.dir.clone().setY(0).normalize(), face = o.face ?? 'closed', top = bed.p.y;
    const side = v3(-dir.z, 0, dir.x), c = bed.p.clone().addScaledVector(side, o.side ?? 0);
    const ch = SET.lieAlong(id, c.clone().setY(top + 0.6 * ST(id)), dir, t, { face }); ch.setFace(face); zeroJ(id);
    const br = Math.sin(t * 1.5 + hsh(id) * 5);
    SET.aim(id, 'ArmL', 0.05, 0, -0.06); SET.aim(id, 'ArmR', 0.05, 0, 0.06); SET.aim(id, 'LegL', 0, 0, -0.02); SET.aim(id, 'LegR', 0, 0, 0.02); rotJ(id, 'Torso', 0.008 * br); squashBack(id, o.squash ?? 1);
    ch.g.updateMatrixWorld(true);
    // the head end 6 cm short of the bed's head end
    let headEnd = bed.p.clone().addScaledVector(dir, bed.len / 2 - (o.headGap ?? 0.06));
    if (bed.obj) { const rc = new THREE.Raycaster(); rc.set(c.clone().setY(top + 0.25), dir); rc.far = bed.len; const h = rc.intersectObject(bed.obj, true).find(x => x.point.y > top + 0.2);
      if (h) headEnd = h.point.clone().setY(top).addScaledVector(dir, -(o.headGap ?? 0.04)); }
    const mx = Math.max(...meshCorners(id).map(q => q.clone().sub(headEnd).dot(dir))); ch.g.position.addScaledVector(dir, -mx); ch.g.updateMatrixWorld(true);
    const body = m => m !== CH[id].P.HeadMesh && !isDesc(m, CH[id].P.Head);
    const lo = minAlong(meshCorners(id, body), v3(0, top, 0), v3(0, 1, 0)); ch.g.position.y += 0.004 - lo; ch.g.updateMatrixWorld(true);
    // the head on the pillow: pitch the head (chin down = the back of the head rises) until its low point clears the pillow top
    const pY = top + (bed.pillowY ?? 0.12) + 0.004, turn = cl(o.turn ?? 0, -0.5, 0.5);
    const headLow = () => minAlong(meshCorners(id, m => isDesc(m, CH[id].P.Head)), v3(0, 0, 0), v3(0, 1, 0));
    let a = 0; rotJ(id, 'Head', 0, turn, 0); const q0 = CH[id].P.Head.quaternion.clone(), soft = o.soft ?? 0.028;
    const at = x => { CH[id].P.Head.quaternion.copy(q0).premultiply(_q.setFromEuler(_e.set(x, 0, 0))); return headLow(); };
    if (at(0) < pY - soft) { const sg = at(0.3) > at(-0.3) ? 1 : -1; let lo2 = 0, hi = 0.55;
      if (at(sg * hi) < pY - soft) a = sg * hi; else { for (let n = 0; n < 16; n++) { const m = (lo2 + hi) / 2; if (at(sg * m) < pY - soft) lo2 = m; else hi = m; } a = sg * hi; } }
    at(a);
    const hl = headLow(); if (hl < pY - soft - 0.002) { ch.g.position.y += pY - soft - hl; ch.g.updateMatrixWorld(true); }   // (a very high pillow: lift the body; it stays within the QA band)
    // the measured check, the same one the QA probe makes: each block's 8 corners against the bed straight below them (mattress, pillow,
    // headboard; never the blanket). Head: re-pitch, then lift the body if a corner still presses more than 'soft' into the bedding.
    if (bed.obj) { const rc = new THREE.Raycaster(), ms = []; bed.obj.traverse(m => { if (m.isMesh && !m.userData.qaNoSurf) ms.push(m); });
      const gapOf = keys => { ch.g.updateMatrixWorld(true); let g = Infinity; for (const k of keys) { const m = k === 'Head' ? CH[id].P.HeadMesh : partMesh(CH[id], k); if (!m) continue;
          m.geometry.computeBoundingBox(); const bb = m.geometry.boundingBox; for (let q = 0; q < 8; q++) { const c = m.localToWorld(v3(q & 1 ? bb.max.x : bb.min.x, q & 2 ? bb.max.y : bb.min.y, q & 4 ? bb.max.z : bb.min.z)); rc.set(v3(c.x, c.y + 0.35, c.z), v3(0, -1, 0)); rc.far = 4; /* the probe's own ray start */ const h = rc.intersectObjects(ms, false)[0]; if (h) g = Math.min(g, c.y - h.point.y); } } return g; };
      if (gapOf(['Head']) < -soft) { let best = { a, g: gapOf(['Head']) }; for (let k = 1; k <= 12; k++) for (const sg of [1, -1]) { const x = cl(a + sg * 0.05 * k, -0.6, 0.6); at(x); const g = gapOf(['Head']); if (g > best.g + 1e-4) best = { a: x, g }; }
        a = best.a; at(a); }
      const gAll = gapOf(JK); if (gAll < -0.012) { ch.g.position.y += -0.012 - gAll; ch.g.updateMatrixWorld(true); } }
    SET.qaState22(id, 'lie', o.surf || null); return { ch, headPitch: +a.toFixed(3) }; };
  const isDesc = (m, root) => { for (let x = m; x; x = x.parent) if (x === root) return true; return false; };
  const quiltTex = (col) => E.canvasTex(256, 256, (g, w, h) => { const c = new THREE.Color(col); g.fillStyle = '#' + c.getHexString(); g.fillRect(0, 0, w, h);
    g.strokeStyle = 'rgba(255,255,255,0.35)'; g.lineWidth = 3; for (let x = 0; x <= w; x += 64) { g.beginPath(); g.moveTo(x, 0); g.lineTo(x, h); g.stroke(); } for (let y = 0; y <= h; y += 64) { g.beginPath(); g.moveTo(0, y); g.lineTo(w, y); g.stroke(); }
    g.fillStyle = 'rgba(255,255,255,0.18)'; for (let x = 32; x < w; x += 64) for (let y = 32; y < h; y += 64) { g.beginPath(); g.arc(x, y, 9, 0, 2 * PI); g.fill(); } });
  SET.blanket22 = (key, ids, bed, o = {}) => { const NX = 22, NZ = 30; ids = [].concat(ids);
    let bl = K.blankets[key];
    if (!bl) { const geo = new THREE.PlaneGeometry(1, 1, NX - 1, NZ - 1); const tx = quiltTex(o.color ?? 0x5a7ac8); tx.wrapS = tx.wrapT = THREE.RepeatWrapping; tx.repeat.set(2, 3);
      bl = new THREE.Mesh(geo, new THREE.MeshStandardMaterial({ map: tx, roughness: 0.95, side: THREE.DoubleSide })); bl.castShadow = true; bl.receiveShadow = true; bl.name = 'blanket22_' + key; bl.userData.qaNoSurf = true; /* over the sleeper: never a support surface */ bl.frustumCulled = false; E.world.add(bl); K.blankets[key] = bl; }
    bl.visible = true; bl.position.set(0, 0, 0); bl.quaternion.identity(); bl.scale.set(1, 1, 1); bl.updateMatrixWorld(true);
    const dir = bed.dir.clone().setY(0).normalize(), side = v3(-dir.z, 0, dir.x), top = bed.p.y, W = bed.w + 0.36, upTo = o.upTo ?? 0.7; let L = bed.len * upTo + 0.1;
    const foot = bed.p.clone().addScaledVector(dir, -bed.len / 2 - 0.08);
    // up to the shoulders, never over the face: the hem stops 3 cm short of the nearest head point of the sleepers (unless upTo is given)
    if (o.upTo === undefined) { let hn = Infinity; for (const id of ids) for (const c of meshCorners(id, m => isDesc(m, CH[id].P.Head))) hn = Math.min(hn, c.clone().sub(foot).dot(dir)); if (isFinite(hn)) L = Math.max(0.6, hn - 0.03); }
    const meshes = []; for (const id of ids) CH[id].g.traverse(n => { if (n.isMesh && visible(n)) meshes.push(n); });
    const rc = new THREE.Raycaster(); const H = [];
    for (let j = 0; j < NZ; j++) for (let i = 0; i < NX; i++) { const u = i / (NX - 1) - 0.5, v = j / (NZ - 1);
      const P = foot.clone().addScaledVector(side, u * W).addScaledVector(dir, v * L); rc.set(P.clone().setY(top + 3), v3(0, -1, 0)); rc.far = 3.2;
      const h = rc.intersectObjects(meshes, false)[0]; H.push(h ? Math.max(top, h.point.y) : top); }
    // dilate once (a shoe's edge between two samples still lifts the cloth), then blur (the cloth bridges the gaps), then the hems
    { const H2 = H.slice(); for (let j = 0; j < NZ; j++) for (let i = 0; i < NX; i++) { let m = H[j * NX + i]; for (let dj = -1; dj <= 1; dj++) for (let di = -1; di <= 1; di++) { const a = i + di, b = j + dj; if (a >= 0 && b >= 0 && a < NX && b < NZ) m = Math.max(m, H[b * NX + a]); } H2[j * NX + i] = m; } H.splice(0, H.length, ...H2); }
    // blur (the cloth bridges the gaps), then the hems: off the mattress sides + the foot end the cloth hangs down
    for (let pass = 0; pass < 3; pass++) { const H2 = H.slice(); for (let j = 0; j < NZ; j++) for (let i = 0; i < NX; i++) { let s2 = 0, n2 = 0; for (let dj = -1; dj <= 1; dj++) for (let di = -1; di <= 1; di++) { const a = i + di, b = j + dj; if (a < 0 || b < 0 || a >= NX || b >= NZ) continue; s2 += Math.max(H[b * NX + a], H[j * NX + i] - 0.02); n2++; } H2[j * NX + i] = Math.max(H[j * NX + i], s2 / n2); } H.splice(0, H.length, ...H2); }
    const pos = bl.geometry.attributes.position;
    for (let j = 0; j < NZ; j++) for (let i = 0; i < NX; i++) { const u = i / (NX - 1) - 0.5, v = j / (NZ - 1), k = j * NX + i;   // PlaneGeometry rows run top (y +0.5) -> bottom: row r = NZ-1-j
      const ex = Math.max(0, Math.abs(u * W) - bed.w / 2), ez = Math.max(0, -(v * L - 0.08));
      const drop = H[k] > top + 0.02 ? 0 : Math.min(0.26, (ex + ez) * 1.6), y = H[k] + 0.03 - drop + 0.012 * Math.sin(i * 1.7 + j * 0.9);
      const P = foot.clone().addScaledVector(side, u * W * (1 - 0.25 * Math.min(1, drop / 0.26) * 0)).addScaledVector(dir, v * L);
      const r = (NZ - 1 - j) * NX + i; pos.setXYZ(r, P.x, y, P.z); }
    pos.needsUpdate = true; bl.geometry.computeVertexNormals(); bl.geometry.computeBoundingSphere();
    return bl; };

  // ================================================================================================ 12. THE DOG
  const dogParts = root => { const N = {}; root.traverse(n => { if (n.name) N[n.name] = n; }); return N; };
  const mkDog = key => { if (!DOG22) return null; const root = new THREE.Group(); root.name = 'dog22_' + key; const inner = DOG22.scene.clone(true); root.add(inner);
    inner.traverse(n => { if (n.isMesh) { n.castShadow = true; n.receiveShadow = true; } });
    const N = dogParts(inner), rest = {}; for (const k in N) rest[k] = { p: N[k].position.clone(), q: N[k].quaternion.clone() };
    root.updateMatrixWorld(true); const bb = new THREE.Box3().setFromObject(inner), hb = N.Head ? new THREE.Box3().setFromObject(N.Head) : bb;
    const hc = hb.getCenter(v3()), bc = bb.getCenter(v3()); const yawOff = Math.atan2(hc.x - bc.x, hc.z - bc.z);   // where the model's head points (+z = 0)
    inner.position.y = -bb.min.y; E.world.add(root); const d = { root, inner, N, rest, yawOff, h: bb.max.y - bb.min.y }; K.dogs[key] = d; return d; };
  // a leg (+ its paw) swung about the leg's top (pure: rest transforms each call)
  const swingLeg = (d, leg, paw, a) => { const L = d.N[leg]; if (!L) return; const r = d.rest[leg]; if (!L.geometry) { return; } L.geometry.computeBoundingBox();
    const top = v3(0, L.geometry.boundingBox.max.y, 0).applyQuaternion(r.q).add(r.p);
    const q = new THREE.Quaternion().setFromAxisAngle(v3(1, 0, 0), a);
    for (const nm of [leg, paw]) { const n = d.N[nm]; if (!n) continue; const rr = d.rest[nm]; n.position.copy(rr.p).sub(top).applyQuaternion(q).add(top); n.quaternion.copy(q).multiply(rr.q); } };
  SET.dog22 = (key, p, ry, t, o = {}) => { const d = K.dogs[key] || mkDog(key); if (!d) return null; d.root.visible = true;
    for (const k in d.rest) { d.N[k].position.copy(d.rest[k].p); d.N[k].quaternion.copy(d.rest[k].q); }
    const sp = o.speed ?? 1, f = t * 2 * PI * 2.2 * sp, a = 0.55 * Math.min(1, sp);
    swingLeg(d, 'LegFL', 'PawFL', a * Math.sin(f)); swingLeg(d, 'LegBR', 'PawBR', a * Math.sin(f)); swingLeg(d, 'LegFR', 'PawFR', -a * Math.sin(f)); swingLeg(d, 'LegBL', 'PawBL', -a * Math.sin(f));
    for (const nm of ['Tail', 'TailTip']) { const n = d.N[nm]; if (n) n.quaternion.premultiply(_q.setFromEuler(_e.set(0, 0.5 * Math.sin(t * 2 * PI * 4), 0))); }
    const s = o.s ?? 1; d.root.scale.setScalar(s); d.root.position.copy(p); d.root.position.y += (o.gy ? 0 : 0) + 0.04 * s * Math.abs(Math.sin(f)) * Math.min(1, sp);
    d.root.rotation.set(0, ry - d.yawOff, 0); d.root.updateMatrixWorld(true);
    // the paws on the ground: lift so the lowest point is at p.y (+4 mm)
    const lo = new THREE.Box3().setFromObject(d.inner).min.y; d.root.position.y += p.y + 0.004 - lo; d.root.updateMatrixWorld(true);
    if (o.grump !== undefined) SET.dogGrump22(d.inner, o.grump);
    return d.root; };
  SET.dogRun22 = (key, c, r, t, o = {}) => { const w = o.w ?? 1.1, a = w * t + (o.ph ?? 0), p = c.clone().add(v3(Math.cos(a) * r, 0, Math.sin(a) * r)); p.y = (o.gy || SET.gy)(p.x, p.z);
    const sg = Math.sign(w) || 1, ry = Math.atan2(-Math.sin(a) * sg, Math.cos(a) * sg);   // along the tangent (dog22 heading: atan2(x, z))
    return SET.dog22(key, p, ry, t, { speed: 1.3, ...o }); };
  // grumpy brows (two dark bars angled down to the middle) over any dog instance's eyes; k 0..1 (pure: scaled by k)
  SET.dogGrump22 = (dogRoot, k = 1) => { let N = dogRoot.userData.N22; if (!N) { N = dogRoot.userData.N22 = dogParts(dogRoot); }
    let br = dogRoot.userData.brows22; const eL = N.EyeL, eR = N.EyeR; if (!eL || !eR) return null;
    if (!br) { br = []; const m = new THREE.MeshStandardMaterial({ color: 0x2a1a10, roughness: 0.8 });
      for (const e of [eL, eR]) { e.geometry.computeBoundingBox(); const b = e.geometry.boundingBox, sz = b.getSize(v3());
        const bar = new THREE.Mesh(new RoundedBoxGeometry(sz.x * 1.5, sz.y * 0.32, sz.z * 0.6, 2, sz.y * 0.1), m); bar.name = 'dogBrow22'; e.parent.add(bar); br.push({ bar, e, b, sz }); }
      dogRoot.userData.brows22 = br; }
    br.forEach(({ bar, e, b, sz }, i) => { const c = b.getCenter(v3()).applyMatrix4(e.matrix); const inward = (c.x > 0 ? -1 : 1);
      bar.position.copy(c).add(v3(0, sz.y * 0.75, sz.z * 0.25)); bar.rotation.set(0, 0, inward * -0.45 * k); bar.visible = k > 0.02; });
    return br; };
}
