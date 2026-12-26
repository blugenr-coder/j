// s20 "I Was Too Big For The Door" - THE STOMPERS' RIG + THE THREAT FX + THE GROW (web/story/m20/stompers20.js). THREAT part.
// Install AFTER square20(E, ST) (it takes over SET.stompers20, SET.stomperPose20, SET.stomperGlow20 that square20 made):
//   import { stompers20 } from './m20/stompers20.js';   ...   square20(E, ST); roles20(E); stompers20(E);
// EVERYTHING IS A PURE FUNCTION OF TIME: every helper takes the action's local time t (seconds since the action's start, e.g.
// E.T - E.wordAbs(...) / H.W(line, 'word') in the acts) and poses the whole Stomper from its rest pose. Call the helpers in the
// shot, every frame, after SET.marks20(...) (which hides every Stomper and places the ridge ones) and before cam().
// The model (src/models/t20_stomper.py -> assets/t20_stomper.glb): 25.9 m tall, front +Z, root = the ground under the hips.
//
// ---- the low-level rig -------------------------------------------------------------------------------------------------------
//   SET.stompRig20(s, o)      the whole pose. o = { p: world ground point under the hips, yaw (0 faces +Z = south = the town from the
//       ridge), rootQ (an absolute quaternion instead of yaw: tumbling), hip: [dx, dy, dz] (root-local), torso / head: [x, y, z]
//       (euler adds), jaw 0..1 (0.45 = wide), look: world point (the head turns to it, clamped), lookK,
//       feet: { L: { at: world sole point, yaw, pitch }, R: ... } (2-bone IK, knees forward; default: both planted under the hips
//       on o.ground), ground: fn(x, z) -> world y (default SET.gy20), arms: { L / R: { wrist: world point (2-bone IK, elbow pole
//       o.pole or back + out) | fk: { arm, fore } eulers, hand: { curl: [a, b, c] rad (or a number), thumb: [a, b], spread,
//       wrist: [x, y, z] local euler, q: world quaternion of the hand (overrides wrist) } } }, glow (crack emissive x, default 1),
//       mouth (mouth slab emissive, default 1.2), t (story time for the slow crack pulse; default E.T) }
//   SET.stompCavity20(s, 'R')  { p, q } the fist tunnel's world centre + orientation (+Y = out through the thumb side).
//   SET.stompHold20(s, 'R', id, o)  puts R6 `id` IN the fist (after the Stomper is posed): upright along the thumb axis, head + the
//       free right arm out over the index finger (waving), legs inside; o.pose (extra S() options), o.face, o.role ('brick'), o.yaw.
//   SET.gy20(x, z)             world ground height for a Stomper foot (the ridge heightfield / the square cobbles).
//   SET.stomperPose20 / SET.stomperGlow20 / SET.marks20 keep square20's contract (p, yaw, walk, reach, crouch, scale) on this rig.
//
// ---- the actions (each returns { steps: [{ t, p }] (footstep impact times, action-local, for sound / cuts), ... }) -------------
//   SET.stompStand20(s, { p, yaw, t, crouch, look })    idle (breathing, the crack pulse); crouch 1 = sitting dormant (hook: 1 -> 0)
//   SET.stompRise20(s, { p, yaw, t, dur = 1.2, delay })  crouch 1 -> 0 + the cracks light 0.3 -> 1.6 (the hook) + one step at the end
//   SET.stompWalk20(s, { from, yaw | to, t, speed = 4.4, step = 4.2, dur, run, ground, look })   heavy walk (planted feet, hip
//       bob, sway, arm swing) from `from` along yaw; `to` + dur: walks there and stops on a planted step. run: the comedy run
//       (arms pumping, lean, 2.3 x cadence). Every landing -> SET.stompImpact20 (shake 0.25 s, dust puff, cobbles jump).
//   SET.stompReach20(s, { p, yaw, t, wallTop: world point on the wall top in front of him, target: world point over the town side,
//       k (0..1 or omitted: t-driven 0 -> 1 over dur 1.6), push (0..1: the Brick kids shove the hand back up), side = 'R' })
//   SET.stompStomp20(s, { p, yaw, t, at = 0.9, side = 'R' })  lift a foot high and STOMP at `at` (impact)
//   SET.stompPound20(s, { p, yaw, t, target, hits: [t1, t2, ...] })  both fists overhead, hammering down on `target` (night 2 wall)
//   SET.stompGrab20(s, { p, yaw, t, kid: 'v29', kidAt: world feet point, tGrab = 1.1, tLift = 1.5, dur = 2.4, mouthAt })  reach
//       down, the fist closes round the kid (head + one arm out), lifts him toward the glowing mouth (mouth glow 1.2 -> 4, jaw
//       opens). Kyle is placed by the helper from tGrab on (before it the shot stands him on the cobbles at kidAt).
//   SET.stompHoldAt20(s, { p, yaw, t, kid, wrist: world point, side = 'R', handYaw })  hold the kid out at a point (line 29-30)
//   SET.stompSwat20(s, { p, yaw, t, target: world point, at = 0.8, side = 'L' })  a flat-hand swat (pops a Puff)
//   SET.stompKnot20(s, { p, yaw, t, kids: [idA, idB], dur = 1.8 })  takes two Stretch kids' arms and ties them (lays the roles20
//       arm chains along knotted curves; the kids are posed by the shot BEFORE this call, role20 'stretch' on)
//   SET.stompThrown20(s, { t, from, to, dur = 2.6, apex = 70, spin = 3.2 })  tumbles from `from` over the ridge to `to` (behind the
//       crest), flailing; the far DUST PLUME rises at `to` after the landing. { land } = the landing time (action-local).
//   SET.stompCarried20(s, { t, p, q })  dangling + flailing in a giant's grip (root at p, quaternion q: the act part's hand)
//   SET.stompLookRun20(s, { p, yaw, t, up: world point (the giant's face), other: world point (a neighbour's head),
//       tOther = 1.1, tTurn = 2.0, runYaw (default yaw + PI: back up the mountain), ground })  look up, look at each other, turn,
//       RUN (comedy run). The run's footsteps register impacts (small shakes at a distance).
//
// ---- FX (all pure; committed in scene.onBeforeRender, so nothing shows in a frame that did not ask for it) --------------------
//   SET.stompImpact20(age, p, o)  a footstep / slam that happened `age` s ago at world p: camera shake (0.25 s, scaled by the
//       distance to the lens), dust puff, cobbles jumping (o.cobbles default: p is on the square), o.amp. (The actions call it.)
//   SET.stompPlume20(age, p, o)   a far dust plume (the thrown Stomper landing behind the crest), o.scale.
//   SET.stompFX20 = { shakeK: 1 (global multiplier, 0 = no shake), dustK: 1 }
//
// ---- THE GROW (line 32) + the giant shadow (28) + the light column (31) ------------------------------------------------------
//   SET.growScale20(k) = the scale at progress k (0..1, eased exponential 1 -> 25); SET.growK20(s) its inverse.
//   SET.grow20(id, k, o)  after S(id) (+ role / hoodie): scales the R6 about its planted feet (feet stay on SET.gy / o.gy), the
//       glasses (face map) scale with him; the hoodie stage by scale: 'baggy' (< o.fitAt 1.6), 'fit', 'crop' (k >= o.cropK 0.8 or
//       o.crop) -> SET.hoodie20(id, stage) if the cast part provides it, else the fallback crop-top belly band (skin + a hem).
//   SET.giantShadow20(k, o)  the white-hot Door light that throws Daniel's shadow huge across the square and up the south-row fronts:
//       a hard shadow-casting spot at o.from (default 0.7 m up just in front of the Door's planks: far below Daniel's head, so his
//       shadow is x5-8 on the south-row fronts) aimed at o.aim, decay 0, o.power (26), o.ambient (0..1: the hemi + moon + lamps
//       scaled for this frame so the shadow reads; default 0.25). k 0 = off. Proven (threat20 views 16/22/26/27/28): Daniel's
//       shadow runs across the cobbles and climbs a whole house front; stage him on the light -> aim line, clear of the fountain.
//   SET.lightColumn20(k, o)  the white light column: from o.from (MAP.DoorLight) bending across the square into o.to (Daniel's
//       chest, a world point), o.grow (0..1: the beam's head travelling), o.t (wobble), o.width; a flare + a light at the chest.
export function stompers20(E, opt = {}) {
  const { THREE, PI, v3, SET, CH, S, camera, scene } = E;
  const MAP = SET.MAP, S0 = MAP.Sq || v3(0, 0, -1500);
  const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x)), lerp = (a, b, u) => a + (b - a) * u;
  const sst = (a, b, x) => { const u = clamp((x - a) / (b - a)); return u * u * (3 - 2 * u); };
  const ssr = (a, b, x) => { const u = clamp((x - a) / (b - a)); return u * u * u * (u * (u * 6 - 15) + 10); };
  const eo = u => 1 - Math.pow(1 - clamp(u), 3), ei = u => Math.pow(clamp(u), 3);
  const hash = (a, b) => { const x = Math.sin(a * 127.1 + b * 311.7) * 43758.5453; return x - Math.floor(x); };
  const _q = new THREE.Quaternion(), _q2 = new THREE.Quaternion(), _e = new THREE.Euler(), _v = v3(), _v2 = v3(), _m = new THREE.Matrix4();
  const UP = v3(0, 1, 0);
  // ground for Stomper feet: the ridge heightfield (town-local) + the cobbles' 0.02 on the square
  const gy20 = SET.gy20 = (x, z) => { const lx = x - S0.x, lz = z - S0.z; const r = SET.ridgeY ? SET.ridgeY(lx, lz) : 0;
    const onSq = Math.abs(lx) < 26 && Math.abs(lz) < 26; return S0.y + r + (onSq || (Math.abs(lx) < 5 && lz > 0 && lz < 96) ? 0.02 : 0); };
  const onSquare = p => { const lx = p.x - S0.x, lz = p.z - S0.z; return (Math.abs(lx) < 26 && Math.abs(lz) < 26) || (Math.abs(lx) < 5 && lz > 0 && lz < 96); };

  // ============================================================================================ instances (per-instance materials)
  const NODES = ['Hips', 'Torso', 'TorsoChunks', 'Head', 'Jaw', 'Brow', 'MouthGlow', 'LegL', 'LegR', 'ShinL', 'ShinR', 'FootL', 'FootR',
    'ArmL', 'ArmR', 'ForeL', 'ForeR', 'HandL', 'HandR', 'GripL', 'GripR', 'CavityL', 'CavityR', 'ThumbL', 'ThumbR', 'ThumbL2', 'ThumbR2'];
  for (const sd of 'LR') for (let f = 0; f < 3; f++) for (const k of 'abc') NODES.push(`F${sd}${f}${k}`);
  let list = SET.stompers20;
  if (!list || !list.length) { list = SET.stompers20 = []; if (E.G.t20_stomper) for (let k = 0; k < 5; k++) { const o = E.G.t20_stomper.scene.clone(true); o.visible = false; E.world.add(o); list.push(o); } }
  list.forEach((s, idx) => {
    const J = {}; s.traverse(c => { if (NODES.includes(c.name) && !J[c.name]) J[c.name] = c; });
    for (const k in J) { J[k].userData.p0 = J[k].position.clone(); J[k].userData.q0 = J[k].quaternion.clone(); }
    const M = {}; const jawSet = new Set(); if (J.Jaw) J.Jaw.traverse(c => jawSet.add(c));
    s.traverse(c => { if (!c.isMesh) return; c.castShadow = true; c.receiveShadow = true;
      const n = c.material.name === 'StompFace' && jawSet.has(c) ? 'StompJaw' : c.material.name; if (!M[n]) { M[n] = c.material.clone(); M[n].name = n; } c.material = M[n]; });
    if (M.StompMouth) { M.StompMouth.emissive.set(0xff8a2a); M.StompMouth.color.set(0x3a1606); }
    s.userData.J = J; s.userData.M = M; s.userData.idx = idx; s.userData.ph = hash(idx, 7) * 6.28;
    s.name = 'Stomper' + idx;
  });
  // rest positions (root-local) of the joints we need: measured once on a neutral instance
  const R0 = (() => { const s = list[0]; if (!s) return null; const J = s.userData.J; s.position.set(0, 0, 0); s.quaternion.identity(); s.scale.setScalar(1); s.updateMatrixWorld(true);
    const wp = n => J[n] ? J[n].getWorldPosition(v3()) : v3(); const r = {};
    for (const n of ['Hips', 'LegL', 'LegR', 'ShinL', 'ShinR', 'FootL', 'FootR', 'ArmL', 'ArmR', 'ForeL', 'ForeR', 'HandL', 'HandR', 'CavityL', 'CavityR', 'Head', 'Jaw']) r[n] = wp(n);
    // the sole under each ankle (the foot's lowest point straight below the ankle pivot)
    r.ankleH = r.FootL.y; r.legLen = r.LegL.distanceTo(r.ShinL) + r.ShinL.distanceTo(r.FootL); return r; })();

  // ============================================================================================ the pose core
  const rest = s => { const J = s.userData.J; for (const k in J) { J[k].position.copy(J[k].userData.p0); J[k].quaternion.copy(J[k].userData.q0); } };
  const rotE = (n, x = 0, y = 0, z = 0, order = 'XYZ') => { if (n) n.quaternion.multiply(_q.setFromEuler(_e.set(x, y, z, order))); };
  // set a node's WORLD quaternion (keeps its position)
  const setWQ = (n, qw) => { n.parent.updateMatrixWorld(true); n.parent.getWorldQuaternion(_q2); n.quaternion.copy(_q2.invert().multiply(qw)); n.updateMatrixWorld(true); };
  // rotate node n so that the world direction from its pivot to child c's pivot points at T (minimal rotation)
  const aimTo = (n, c, T) => { n.updateMatrixWorld(true); const a = n.getWorldPosition(v3()), b = c.getWorldPosition(v3());
    const d0 = b.sub(a).normalize(), d1 = T.clone().sub(a).normalize(); if (d1.lengthSq() < 1e-9) return;
    const qd = new THREE.Quaternion().setFromUnitVectors(d0, d1); const qw = n.getWorldQuaternion(new THREE.Quaternion()); setWQ(n, qd.multiply(qw)); };
  // 2-bone IK: A (upper) -> B (middle) -> C (end pivot) reaching T, the middle joint bending toward world direction `pole`
  const ik2 = (A, B, C, T, pole) => { A.updateMatrixWorld(true);
    const pa = A.getWorldPosition(v3()), pb = B.getWorldPosition(v3()), pc = C.getWorldPosition(v3());
    const la = pa.distanceTo(pb), lb = pb.distanceTo(pc); const D = T.clone().sub(pa); let d = D.length();
    d = clamp(d, Math.abs(la - lb) + 0.05, la + lb - 0.02); const u = D.normalize();
    const pp = pole.clone().sub(u.clone().multiplyScalar(pole.dot(u))); if (pp.lengthSq() < 1e-6) pp.set(0, 0, 1); pp.normalize();
    const ca = clamp((la * la + d * d - lb * lb) / (2 * la * d), -1, 1), sa = Math.sqrt(1 - ca * ca);
    const Ep = pa.clone().add(u.clone().multiplyScalar(la * ca)).add(pp.multiplyScalar(la * sa));
    aimTo(A, B, Ep); aimTo(B, C, pa.clone().add(u.multiplyScalar(d))); };
  const curlArr = c => Array.isArray(c) ? c : [c ?? 0.6, c ?? 0.6, (c ?? 0.6) * 0.85];
  const handPose = (s, sd, h = {}) => { const J = s.userData.J, sx = sd === 'R' ? 1 : -1;
    const H = J['Hand' + sd]; if (!H) return;
    if (h.q) setWQ(H, h.q); else if (h.wrist) rotE(H, ...h.wrist);
    const c = curlArr(h.curl), sp = h.spread || 0;
    for (let f = 0; f < 3; f++) { const fc = h.fingers && h.fingers[f] != null ? curlArr(h.fingers[f]) : c;
      rotE(J[`F${sd}${f}a`], (f - 1) * sp * 0.28, 0, -sx * fc[0]); rotE(J[`F${sd}${f}b`], 0, 0, -sx * fc[1]); rotE(J[`F${sd}${f}c`], 0, 0, -sx * fc[2]); }
    const th = h.thumb || [c[0] * 0.8, c[1] * 0.5]; rotE(J['Thumb' + sd], -sp * 0.3, 0, -sx * th[0]); rotE(J['Thumb' + sd + '2'], 0, 0, -sx * th[1]); };
  const pulse = (s, t) => 0.86 + 0.14 * Math.sin(t * 2 * PI / 3.4 + s.userData.ph) + 0.05 * Math.sin(t * 2 * PI / 1.3 + 2 * s.userData.ph);

  const stompRig = SET.stompRig20 = (s, o = {}) => {
    if (!s || !R0) return; const J = s.userData.J, M = s.userData.M; rest(s); s.visible = true;
    s.position.copy(o.p || v3()); if (o.rootQ) s.quaternion.copy(o.rootQ); else s.quaternion.setFromAxisAngle(UP, o.yaw || 0);
    s.scale.setScalar(o.scale || 1);
    const ground = o.ground || gy20, h = o.hip || [0, 0, 0];
    J.Hips.position.add(_v.set(h[0], h[1], h[2]));
    if (o.hipRot) rotE(J.Hips, ...o.hipRot);
    if (o.torso) rotE(J.Torso, ...o.torso);
    if (o.head) rotE(J.Head, ...o.head);
    if (o.jaw) rotE(J.Jaw, 0.42 * o.jaw);
    s.updateMatrixWorld(true);
    // look-at: the head turns toward a world point (clamped), weight lookK
    if (o.look && J.Head) { const hp = J.Head.getWorldPosition(v3()).add(v3(0, 3.5 * (o.scale || 1), 0)); const d = o.look.clone().sub(hp);
      J.Head.parent.getWorldQuaternion(_q2); const dl = d.applyQuaternion(_q2.clone().invert());
      const yaw = clamp(Math.atan2(dl.x, dl.z), -1.1, 1.1), pitch = clamp(Math.atan2(dl.y, Math.hypot(dl.x, dl.z)), -0.55, 0.75), k = o.lookK ?? 1;
      rotE(J.Head, -pitch * k, yaw * k, 0, 'YXZ'); s.updateMatrixWorld(true); }
    // legs: feet planted (IK)
    const sc = o.scale || 1, tg = {};
    for (const sd of 'LR') { const F = (o.feet || {})[sd] || {}; let at = F.at, planted = !F.at;
      if (!at) { at = R0['Foot' + sd].clone(); at.y = 0; at.applyQuaternion(s.quaternion).multiplyScalar(sc).add(s.position); at.y = ground(at.x, at.z); }
      if (F.free) { tg[sd] = { F }; continue; }
      const fyaw = F.yaw ?? (o.rootQ ? null : (o.yaw || 0)); const fq = new THREE.Quaternion();
      if (fyaw === null) fq.copy(s.quaternion); else fq.setFromAxisAngle(UP, fyaw);
      // a sole ON the ground follows the terrain (the ridge slope): tilt the foot to the ground normal under it
      const onG = Math.abs(at.y - ground(at.x, at.z)) < 0.15;
      if (onG && !F.flat) { // fit the sole's plane to the ground under the heel / toes / both sides (a crest or a dip under a 4.5 m
        // foot), then lift the foot until no sample of the ground is above that plane (no toe buried in a crest)
        const f = v3(0, 0, 1).applyQuaternion(fq).setY(0).normalize(), r = v3(f.z, 0, -f.x), sc0 = o.scale || 1;
        const gAt = (df, ds) => ground(at.x + (f.x * df + r.x * ds) * sc0, at.z + (f.z * df + r.z * ds) * sc0);
        const kF = (gAt(2.8, 0) - gAt(-1.6, 0)) / (4.4 * sc0), kS = (gAt(0, 1.3) - gAt(0, -1.3)) / (2.6 * sc0);
        let lift = 0; for (const df of [-1.6, 0, 1.4, 2.8]) for (const ds of [-1.3, 0, 1.3]) lift = Math.max(lift, gAt(df, ds) - (at.y + (kF * df + kS * ds) * sc0));
        at = at.clone(); at.y += lift;
        const nrm = v3(0, 1, 0).addScaledVector(f, -kF).addScaledVector(r, -kS).normalize(); if (nrm.y < 0.999) fq.premultiply(new THREE.Quaternion().setFromUnitVectors(UP, nrm)); }
      if (F.pitch) fq.multiply(_q.setFromAxisAngle(_v.set(1, 0, 0), F.pitch));
      if (F.roll) fq.multiply(_q.setFromAxisAngle(_v.set(0, 0, 1), F.roll));
      tg[sd] = { F, at, fq, ank: v3(0, R0.ankleH * sc, 0).applyQuaternion(fq).add(at) }; }
    // hips too high for a foot (downhill / a deep step): drop them until every planted leg reaches (98.5 % of its length)
    { let drop = 0; for (const sd of 'LR') { const T = tg[sd]; if (!T.ank) continue; const hj = J['Leg' + sd].getWorldPosition(v3()); const need = R0.legLen * sc * 0.985;
        const h = Math.hypot(T.ank.x - hj.x, T.ank.z - hj.z); if (h >= need) continue; const dy = hj.y - T.ank.y - Math.sqrt(need * need - h * h); drop = Math.max(drop, dy); }
      if (drop > 0) { J.Hips.position.y -= drop / sc; s.updateMatrixWorld(true); } }
    for (const sd of 'LR') { const T = tg[sd], F = T.F;
      if (T.ank) { const fw = v3(0, 0, 1).applyQuaternion(s.quaternion), out = v3(sd === 'R' ? 1 : -1, 0, 0).applyQuaternion(s.quaternion);
        ik2(J['Leg' + sd], J['Shin' + sd], J['Foot' + sd], T.ank, fw.add(out.multiplyScalar(0.25))); setWQ(J['Foot' + sd], T.fq); }
      else if (F.fk) { rotE(J['Leg' + sd], ...F.fk[0]); rotE(J['Shin' + sd], ...F.fk[1]); rotE(J['Foot' + sd], ...(F.fk[2] || [0, 0, 0])); s.updateMatrixWorld(true); } }
    // arms
    for (const sd of 'LR') { const A = (o.arms || {})[sd] || {}; const sx = sd === 'R' ? 1 : -1;
      if (A.wrist) { const pole = A.pole || v3(sx * 0.7, -0.35, -1).applyQuaternion(s.quaternion); ik2(J['Arm' + sd], J['Fore' + sd], J['Hand' + sd], A.wrist, pole); }
      else if (A.fk) { rotE(J['Arm' + sd], ...(A.fk.arm || [0, 0, 0])); rotE(J['Fore' + sd], ...(A.fk.fore || [0, 0, 0])); }
      else { rotE(J['Arm' + sd], 0.04, 0, sx * 0.06); rotE(J['Fore' + sd], -0.12); }
      s.updateMatrixWorld(true);
      handPose(s, sd, A.hand || { curl: [0.95, 1.1, 0.9], thumb: [0.7, 0.5] }); }
    s.updateMatrixWorld(true);
    // materials: the crack pulse, the mouth
    const t = o.t ?? E.T, g = (o.glow ?? 1) * pulse(s, t);
    if (M.StompRock) M.StompRock.emissiveIntensity = g; if (M.StompFace) M.StompFace.emissiveIntensity = g * 1.25;
    const mo = (o.mouth ?? 1.2) * (0.92 + 0.08 * Math.sin(t * 7.3 + s.userData.ph)) * Math.max(0.35, Math.min(1.4, o.glow ?? 1));
    if (M.StompMouth) M.StompMouth.emissiveIntensity = mo; if (M.StompJaw) M.StompJaw.emissiveIntensity = Math.max(g * 1.25, mo);
  };
  SET.stompCavity20 = (s, sd = 'R') => { const c = s.userData.J['Cavity' + sd], H = s.userData.J['Hand' + sd]; s.updateMatrixWorld(true);
    // the tunnel frame: +Y out through the thumb side (the hand's local +Z), +Z = the finger side (the hand's local -Y: down the palm)
    const q = H.getWorldQuaternion(new THREE.Quaternion()).multiply(new THREE.Quaternion().setFromEuler(new THREE.Euler(PI / 2, 0, 0)));
    return { p: c.getWorldPosition(v3()), q }; };
  // a kid in the fist: upright along the tunnel (+Y), facing the finger side, his torso centre at the cavity; head + right arm out
  SET.stompHold20 = (s, sd = 'R', id = 'v29', o = {}) => { const ch = CH[id]; if (!ch || !s) return; const cv = SET.stompCavity20(s, sd);
    S(id, cv.p, 0, { t: o.t ?? E.T, face: o.face || 'scared', waveR: 1, calm: false, ...(o.pose || {}) });
    if (o.role && SET.role20) SET.role20(id, o.role, o.ro || {});
    const g = ch.g; g.quaternion.copy(cv.q).multiply(_q.setFromAxisAngle(UP, (o.yaw ?? 0) + PI));
    const up = v3(0, 1, 0).applyQuaternion(cv.q); g.position.copy(cv.p).sub(up.multiplyScalar((o.depth ?? 0.25) * (o.scale || 1))); g.updateMatrixWorld(true); return ch; };

  // ============================================================================================ FX (impacts, dust, cobbles, plume, shake)
  const FX = SET.stompFX20 = { shakeK: 1, dustK: 1, imp: [], plumes: [], stamp: -1 };
  const reg = () => { if (FX.stamp !== E.T) { FX.stamp = E.T; FX.imp.length = 0; FX.plumes.length = 0; } };
  SET.stompImpact20 = (age, p, o = {}) => { if (age < 0 || age > 3.2) return; reg(); FX.imp.push({ age, p: p.clone(), amp: o.amp ?? 1, cobbles: o.cobbles ?? onSquare(p), dust: o.dust ?? 1, seed: o.seed ?? Math.round(p.x * 7 + p.z * 13) }); };
  SET.stompPlume20 = (age, p, o = {}) => { if (age < 0 || age > 12) return; reg(); FX.plumes.push({ age, p: p.clone(), sc: o.scale ?? 2 }); };
  // a chunky cartoon puff: five overlapping lobes (cauliflower), a solid body with a soft rim, shaded darker underneath
  const puffTex = E.canvasTex(128, 128, (g, w, h) => { const id = g.createImageData(w, h);
    const L = [[0, 0.08, 0.55], [-0.42, 0.22, 0.36], [0.42, 0.2, 0.38], [-0.2, -0.3, 0.4], [0.24, -0.28, 0.38]];
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const dx = (x - w / 2) / (w / 2), dy = (y - h / 2) / (h / 2);
      let a = 0; for (const [cx, cy, r] of L) a = Math.max(a, clamp((r - Math.hypot(dx - cx, dy - cy)) / (r * 0.45)));
      const n = 0.9 + 0.1 * Math.sin(x * 0.31 + Math.sin(y * 0.23) * 3) * Math.sin(y * 0.27 + Math.sin(x * 0.19) * 2.5);
      const sh = 0.74 + 0.26 * (1 - (dy + 1) / 2); const i = (y * w + x) * 4;
      id.data[i] = 255 * sh; id.data[i + 1] = 255 * sh; id.data[i + 2] = 255 * sh; id.data[i + 3] = 255 * clamp(a * n); }
    g.putImageData(id, 0, 0); });
  const DUST = [], NDUST = 140;
  for (let k = 0; k < NDUST; k++) { const sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: puffTex, transparent: true, depthWrite: false, opacity: 0, fog: false }));
    sp.visible = false; sp.renderOrder = 6; sp.name = 'StompDust'; E.world.add(sp); DUST.push(sp); }
  const PLUME = []; for (let k = 0; k < 40; k++) { const sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: puffTex, transparent: true, depthWrite: false, opacity: 0, fog: false }));
    sp.visible = false; sp.renderOrder = 5; sp.name = 'StompPlume'; E.world.add(sp); PLUME.push(sp); }
  // the jumping cobbles: lumpy little setts (a jittered, flattened icosahedron), stone-coloured with the cobble texture
  const cobG = (() => { const g = new THREE.IcosahedronGeometry(0.5, 1); const P = g.attributes.position;
    for (let i = 0; i < P.count; i++) { const x = P.getX(i), y = P.getY(i), z = P.getZ(i), j = 0.85 + 0.3 * hash(Math.round(x * 50 + y * 31), Math.round(z * 47));
      P.setXYZ(i, x * j * 1.15, y * j * 0.62, z * j); } g.computeVertexNormals(); return g; })();
  const cobM = new THREE.MeshStandardMaterial({ color: 0xb8aea2, roughness: 0.9, map: E.tex ? E.tex('../textures/cobble_col.jpg', 0.35, 0.35) : null });
  const NCOB = 220, COB = new THREE.InstancedMesh(cobG, cobM, NCOB); COB.castShadow = true; COB.frustumCulled = false; COB.count = 0; COB.name = 'StompCobbles'; E.world.add(COB);
  const shakeBase = { T: null, q: new THREE.Quaternion(), p: v3() };
  const commit = (cam) => {
    const live = FX.stamp === E.T, night = !!(E.curLook && E.curLook.night);
    const dustCol = night ? new THREE.Color(0x8a93a6) : new THREE.Color(0xe6d8c2);
    let nd = 0, nc = 0, np = 0;
    if (live) for (const im of FX.imp) {
      // dust: a ring of puffs rolling out from the foot + a low central burst
      if (FX.dustK > 0 && im.dust > 0) for (let k = 0; k < 14 && nd < NDUST; k++) { const a = im.age; if (a > 2.8) break;
        const th = (k / 14) * 2 * PI + hash(im.seed, k) * 0.5, sp = DUST[nd++], e = eo(a / 1.2), rr = 2.8 + 6.5 * e * (0.7 + 0.5 * hash(im.seed, k + 20));
        const sz = (3.2 + 5.5 * e) * (0.8 + 0.4 * hash(im.seed, k + 60)) * Math.sqrt(im.amp); sp.scale.set(sz, sz * 0.8, 1);
        sp.position.set(im.p.x + Math.cos(th) * rr, im.p.y + sz * 0.3 + 1.6 * e * (0.5 + 0.8 * hash(im.seed, k + 40)), im.p.z + Math.sin(th) * rr);
        sp.material.opacity = FX.dustK * im.dust * (night ? 0.62 : 0.8) * clamp(a / 0.06) * Math.pow(clamp(1 - a / 2.8), 1.4); sp.material.color.copy(dustCol);
        sp.material.rotation = hash(im.seed, k + 80) * 6.28 + a * 0.3; sp.visible = true; sp.updateMatrixWorld(); }
      if (im.cobbles && im.age < 1.2) for (let k = 0; k < 16 && nc < NCOB; k++) {
        const th = hash(im.seed, k + 100) * 2 * PI, rr = 3.4 + 6 * hash(im.seed, k + 120), v0 = (2.2 + 2.8 * hash(im.seed, k + 140)) * Math.sqrt(im.amp), a = im.age;
        const y = v0 * a - 4.9 * a * a; if (y <= 0 && a > 0.05) continue; const sz = 0.26 + 0.18 * hash(im.seed, k + 160);
        _m.compose(_v.set(im.p.x + Math.cos(th) * rr, im.p.y + 0.06 + Math.max(0, y), im.p.z + Math.sin(th) * rr),
          _q.setFromEuler(_e.set(a * 7 * hash(im.seed, k + 180), th, a * 5)), _v2.set(sz, sz, sz)); COB.setMatrixAt(nc++, _m); } }
    if (live) for (const pl of FX.plumes) for (let k = 0; k < 18 && np < PLUME.length; k++) { const a = pl.age, sp = PLUME[np++], e = eo(a / 5);
      const th = hash(k, 300) * 2 * PI, rr = (6 + 26 * e) * (0.5 + hash(k, 301)) * pl.sc, hgt = (8 + 70 * e * (0.3 + hash(k, 302))) * pl.sc;
      sp.position.set(pl.p.x + Math.cos(th) * rr, pl.p.y + hgt, pl.p.z + Math.sin(th) * rr * 0.6);
      const sz = (18 + 42 * e) * (0.7 + 0.6 * hash(k, 303)) * pl.sc; sp.scale.set(sz, sz, 1); sp.material.color.copy(night ? new THREE.Color(0xaab3c8) : dustCol);
      sp.material.opacity = (night ? 0.72 : 0.7) * clamp(a / 0.4) * Math.pow(clamp(1 - a / 12), 1.2); sp.material.rotation = hash(k, 304) * 6; sp.visible = true; sp.updateMatrixWorld(); }
    for (let k = nd; k < NDUST; k++) DUST[k].visible = false; for (let k = np; k < PLUME.length; k++) PLUME[k].visible = false;
    COB.count = nc; COB.visible = nc > 0; COB.instanceMatrix.needsUpdate = true; COB.updateMatrixWorld();   // (three updates the scene graph BEFORE onBeforeRender)
    // camera shake: each impact younger than 0.25 s, by distance (30 m -> 1, 120 m -> 0.25)
    if (cam === camera) {
      if (shakeBase.T !== E.T) { shakeBase.T = E.T; shakeBase.q.copy(camera.quaternion); shakeBase.p.copy(camera.position); }
      else { camera.quaternion.copy(shakeBase.q); camera.position.copy(shakeBase.p); }
      let px = 0, py = 0, dy = 0;
      if (live && FX.shakeK > 0) for (const im of FX.imp) { const a = im.age; if (a > 0.25) continue;
        const env = Math.pow(1 - a / 0.25, 2) * im.amp * FX.shakeK * clamp(30 / Math.max(12, camera.position.distanceTo(im.p)), 0.12, 1.25);
        px += env * 0.9 * Math.sin(a * 2 * PI * 13 + 0.7) * PI / 180; py += env * 0.5 * Math.sin(a * 2 * PI * 9 + 1.9) * PI / 180; dy += env * 0.05 * Math.sin(a * 2 * PI * 11); }
      if (px || py || dy) { camera.rotateX(px); camera.rotateY(py); camera.position.y += dy; camera.updateMatrixWorld(true); }
    }
  };
  { const prev = scene.onBeforeRender; scene.onBeforeRender = (r, sc, cam, rt) => { if (prev) prev(r, sc, cam, rt); commit(cam); }; }

  // ============================================================================================ actions
  const fwdOf = yaw => v3(Math.sin(yaw), 0, Math.cos(yaw)), rightOf = yaw => v3(Math.cos(yaw), 0, -Math.sin(yaw));
  const W = (s, o, local) => { const yaw = o.yaw || 0; return v3(local[0], local[1], local[2]).applyAxisAngle(UP, yaw).add(o.p); };   // root-local -> world
  const groundAt = (o, p) => (o.ground || gy20)(p.x, p.z);
  // breathing idle layer
  const idle = (s, t) => ({ torso: [0.03 * Math.sin(t * 1.3 + s.userData.ph), 0.04 * Math.sin(t * 0.5 + s.userData.ph), 0], head: [0.04 * Math.sin(t * 0.7 + 1), 0.12 * Math.sin(t * 0.33 + s.userData.ph), 0] });
  // crouch pose (dormant on the crest / gathering to grab): hips drop, torso forward, knuckles on the ground in front
  const crouchPose = (s, o, c, t) => { const I = idle(s, t); const yaw = o.yaw || 0, hipDrop = 3.0 * c;
    const ret = { p: o.p, yaw, ground: o.ground, hip: [0, -hipDrop, 0.6 * c], torso: [0.42 * c + I.torso[0], I.torso[1], 0], head: [-0.3 * c + I.head[0], I.head[1], 0], look: o.look, glow: o.glow, t: o.t0 ?? E.T };
    if (c > 0.02) { ret.arms = {}; for (const sd of 'LR') { const sx = sd === 'R' ? 1 : -1; const rel = W(s, o, [sx * 10.6, 0, 6.5]); const gnd = groundAt(o, rel);
      const restW = W(s, o, [sx * 10.1, 5.0 - hipDrop * 0.5, 0.4]); const kn = v3(rel.x, gnd + 2.6, rel.z);
      ret.arms[sd] = { wrist: restW.lerp(kn, sst(0, 1, c)), hand: { curl: [1.25, 1.35, 1.1], thumb: [0.9, 0.6], wrist: [0.35 * c, 0, 0] } }; } }
    return ret; };
  SET.stompStand20 = (s, o = {}) => { const t = o.t ?? 0; stompRig(s, crouchPose(s, o, o.crouch || 0, t)); return { steps: [] }; };
  SET.stompRise20 = (s, o = {}) => { const t = o.t ?? 0, d = o.delay ?? 0, dur = o.dur ?? 1.2; const c = 1 - ssr(d, d + dur, t);
    const r = crouchPose(s, o, c, t); r.glow = lerp(o.glow0 ?? 0.3, o.glow1 ?? 1.6, sst(d, d + dur * 0.7, t)); r.mouth = lerp(0.4, 1.6, sst(d, d + dur, t));
    // one heavy step forward at the end (right foot)
    const ts = d + dur + 0.15, k = sst(ts, ts + 0.55, t), lift = Math.sin(PI * k) * 1.4;
    if (t > ts) { const base = W(s, o, [4.3, 0, -0.2 + 3.2 * k]); base.y = groundAt(o, base) + lift; r.feet = { R: { at: base, pitch: -0.18 * Math.sin(PI * k) } }; r.hip = [0, -0.4 * Math.sin(PI * k), 1.6 * k]; }
    stompRig(s, r); const tImp = ts + 0.55, P = W(s, o, [4.3, 0, 3.0]);
    SET.stompImpact20(t - tImp, P.setY(groundAt(o, P)), { amp: o.amp ?? 1.2 }); return { steps: [{ t: tImp, p: P }] }; };

  // ---- THE WALK (heavy) / THE COMEDY RUN
  const walkCore = (s, o, t, extra = {}) => {
    const run = !!o.run, yaw = o.to && !o.yaw ? Math.atan2(o.to.x - o.from.x, o.to.z - o.from.z) : (o.yaw || 0);
    const fw = fwdOf(yaw), rt = rightOf(yaw);
    const Sx = o.step ?? (run ? 5.4 : 4.2), sw = run ? 0.72 : 0.62, H = run ? 2.4 : 1.5;
    let speed = o.speed ?? (run ? 10.5 : 4.4); const total = o.to ? Math.hypot(o.to.x - o.from.x, o.to.z - o.from.z) : Infinity;
    if (o.to && o.dur) speed = total / o.dur;
    const ph0 = o.phase ?? 0.5;   // u at d = 0 (0.5: the swing of foot 0 is half way; 0 = starting from a planted stance)
    let u = (Math.max(0, t) * speed) / Sx + ph0; const uEnd = isFinite(total) ? Math.floor(total / Sx + ph0) + sw + 0.001 : Infinity;
    const stopped = u >= uEnd; if (stopped) u = uEnd;
    const d = (u - ph0) * Sx, base = o.from.clone().add(fw.clone().multiplyScalar(d));
    const n = Math.floor(u), f = u - n, swingL = ((n % 2) + 2) % 2 === 0;
    const footAt = (side, uu) => { const lat = side === 'L' ? -4.3 : 4.3; const p = o.from.clone().add(fw.clone().multiplyScalar((uu - ph0) * Sx - 0.2)).add(rt.clone().multiplyScalar(lat)); p.y = groundAt(o, p); return p; };
    const e = ssr(0, sw, f), lift = Math.sin(PI * e) * H * (stopped ? 0 : 1);
    const sideSw = swingL ? 'L' : 'R', sideSt = swingL ? 'R' : 'L';
    const pSw = footAt(sideSw, lerp(n - 0.5, n + 1.5, e)); pSw.y += lift; const pSt = footAt(sideSt, n + 0.5);
    // the body: bob (rises with the swing, drops at the impact), sway toward the stance foot, twist, lean (run)
    const imp = f - sw, thud = imp > 0 ? Math.exp(-imp * 9) * Math.sin(Math.min(PI, imp * 18)) : 0;
    const bob = (run ? 0.6 : 0.35) * Math.sin(PI * e) - (run ? 0.5 : 0.75) * thud - 0.45;
    const sg = swingL ? 1 : -1, sway = 0.055 * sg * Math.sin(PI * clamp(f / sw)) * (stopped ? 0 : 1);
    const grnd = groundAt(o, base); const p = v3(base.x, grnd, base.z);
    const lean = run ? 0.32 : 0.06, arm = (run ? 0.95 : 0.32) * Math.cos(PI * u) * (stopped ? 0.2 : 1);
    const t2 = o.t0 ?? E.T;
    const r = { p, yaw, ground: o.ground, hip: [0, bob, 0], hipRot: [0, 0.06 * Math.sin(PI * u), sway], torso: [lean + 0.03 * thud, -0.08 * Math.sin(PI * u), -sway * 0.5],
      head: [-lean * 0.7 + 0.05 * thud, 0.06 * Math.sin(PI * u), 0], look: o.look, glow: o.glow, t: t2,
      feet: { [sideSw]: { at: pSw, pitch: -0.22 * Math.sin(PI * e) * (stopped ? 0 : 1), yaw }, [sideSt]: { at: pSt, yaw } },
      arms: run ? { L: { fk: { arm: [-arm - 0.2, 0, -0.15], fore: [-1.35, 0, 0] }, hand: { curl: [1.3, 1.4, 1.1] } }, R: { fk: { arm: [arm - 0.2, 0, 0.15], fore: [-1.35, 0, 0] }, hand: { curl: [1.3, 1.4, 1.1] } } }
        : { L: { fk: { arm: [-arm, 0, -0.07], fore: [-0.25 - 0.15 * Math.max(0, -Math.cos(PI * u)), 0, 0] } }, R: { fk: { arm: [arm, 0, 0.07], fore: [-0.25 - 0.15 * Math.max(0, Math.cos(PI * u)), 0, 0] } } },
      ...extra };
    stompRig(s, r);
    // footstep impacts: landings at u = k + sw (every integer k), up to now
    const steps = []; const kMax = Math.floor(u - sw);
    for (let k = kMax; k >= kMax - 3; k--) { const uk = k + sw; if (uk > uEnd + 1e-6) continue;
      const tk = ((uk - ph0) * Sx) / speed; if (tk < -0.01) continue; const side = ((k % 2) + 2) % 2 === 0 ? 'L' : 'R'; const fp = footAt(side, k + 1.5);
      steps.push({ t: tk, p: fp }); SET.stompImpact20(t - tk, fp, { amp: (o.amp ?? (run ? 0.6 : 1.0)), dust: o.dust ?? 1 }); }
    return { steps: steps.reverse(), p, yaw, stopped, u };
  };
  SET.stompWalk20 = (s, o = {}) => walkCore(s, o, o.t ?? 0);
  // every landing time of a walk in [0, until] (for the sound part / cuts), without posing anything
  SET.stompSteps20 = (o = {}, until = 10) => { const run = !!o.run, Sx = o.step ?? (run ? 5.4 : 4.2), sw = run ? 0.72 : 0.62, ph0 = o.phase ?? 0.5;
    let speed = o.speed ?? (run ? 10.5 : 4.4); const total = o.to ? Math.hypot(o.to.x - o.from.x, o.to.z - o.from.z) : Infinity; if (o.to && o.dur) speed = total / o.dur;
    const uEnd = isFinite(total) ? Math.floor(total / Sx + ph0) + sw + 0.001 : Infinity, out = [];
    for (let k = 0; k < 200; k++) { const uk = k + sw; if (uk > uEnd) break; const tk = ((uk - ph0) * Sx) / speed; if (tk > until) break; if (tk >= 0) out.push(tk); } return out; };

  // ---- REACH OVER THE WALL (night 1): the right arm up, over the coping and down into the town side, hand open; the left hand
  // braced on the wall top; the Brick kids' push shoves the hand back up (o.push)
  SET.stompReach20 = (s, o = {}) => { const t = o.t ?? 0, side = o.side || 'R', sx = side === 'R' ? 1 : -1, oth = side === 'R' ? 'L' : 'R';
    const k = o.k ?? ssr(0, o.dur ?? 1.6, t), push = o.push ?? 0, I = idle(s, t);
    const top = o.wallTop || W(s, o, [0, 4, 10]), tgt = o.target || top.clone().add(fwdOf(o.yaw || 0).multiplyScalar(6)).setY(top.y + 1.5);
    const restW = W(s, o, [sx * 10.1, 5, 0.4]), apex = top.clone().add(v3(0, 7.5, 0)).add(rightOf(o.yaw || 0).multiplyScalar(sx * 2));
    const a1 = ssr(0, 0.55, k), a2 = ssr(0.45, 1, k);
    const wr = restW.clone().lerp(apex, a1).lerp(tgt, a2); wr.y += 3.5 * push; wr.add(fwdOf(o.yaw || 0).multiplyScalar(-2.5 * push));
    // the wobble of the pushed hand
    wr.x += 0.4 * push * Math.sin(t * 9); wr.y += 0.3 * push * Math.sin(t * 13);
    const braceW = W(s, o, [-sx * 6.5, 0, 9.5]); braceW.y = top.y + 1.2;
    const hq = new THREE.Quaternion().setFromAxisAngle(UP, (o.yaw || 0)).multiply(_q.setFromEuler(_e.set(-PI / 2 - 0.35 * a2, 0, -sx * 0.2)));
    stompRig(s, { p: o.p, yaw: o.yaw, ground: o.ground, hip: [0, -0.7 * k, 0.5 * k], torso: [0.32 * k + I.torso[0], -sx * 0.12 * k, sx * 0.05 * k], head: [0.05, 0, 0],
      look: o.look || tgt, glow: o.glow, t: o.t0 ?? E.T, jaw: 0.12 * k,
      arms: { [side]: { wrist: wr, hand: { curl: lerp(0.9, 0.12, a1) + 0.25 * push, spread: 0.8 * a2, thumb: [0.2, 0.1], q: a2 > 0.01 ? hq : null, wrist: a2 > 0.01 ? null : [0.3, 0, 0] } },
        [oth]: { wrist: W(s, o, [-sx * 10.1, 5, 0.4]).lerp(braceW, ssr(0.2, 0.8, k)), hand: { curl: [1.1, 1.2, 1.0] } } } });
    return { steps: [] }; };

  // ---- STOMP: lift one foot high, slam at `at`
  SET.stompStomp20 = (s, o = {}) => { const t = o.t ?? 0, at = o.at ?? 0.9, side = o.side || 'R', sx = side === 'R' ? 1 : -1;
    const up = ssr(0, at * 0.75, t) * (1 - ssr(at - 0.16, at, t)), I = idle(s, t);
    const f = W(s, o, [sx * 4.3, 0, -0.2 + 1.2 * ssr(0, at, t)]); f.y = groundAt(o, f) + 3.2 * up;
    const thud = t > at ? Math.exp(-(t - at) * 8) : 0;
    stompRig(s, { p: o.p, yaw: o.yaw, ground: o.ground, hip: [-sx * 0.8 * up, -0.4 * up - 0.6 * thud, 0], hipRot: [0, 0, -sx * 0.07 * up], torso: [0.1 * up + 0.12 * thud + I.torso[0], 0, sx * 0.05 * up],
      feet: { [side]: { at: f, pitch: -0.3 * up } }, look: o.look, glow: (o.glow ?? 1) * (1 + 0.5 * thud), t: o.t0 ?? E.T,
      arms: { L: { fk: { arm: [-0.5 * up, 0, -0.35 * up], fore: [-0.8 * up, 0, 0] } }, R: { fk: { arm: [-0.5 * up, 0, 0.35 * up], fore: [-0.8 * up, 0, 0] } } } });
    const P = W(s, o, [sx * 4.3, 0, 1.0]); P.y = groundAt(o, P); SET.stompImpact20(t - at, P, { amp: o.amp ?? 1.4 }); return { steps: [{ t: at, p: P }] }; };

  // ---- POUND: both fists overhead, hammering down on a target (night 2: the wall), hits at the given times
  SET.stompPound20 = (s, o = {}) => { const t = o.t ?? 0, hits = o.hits || [0.8, 1.9], I = idle(s, t);
    const tgt = o.target || W(s, o, [0, 4, 9]); let last = -9;
    // the swing: for the nearest hit, raise over [h-0.75, h-0.2], slam [h-0.2, h], hold low a beat
    let up = 0; for (const h of hits) { const a = ssr(h - 0.8, h - 0.22, t) * (1 - ssr(h - 0.2, h, t)); up = Math.max(up, a); if (t >= h) last = h; }
    const down = last > -9 ? Math.exp(-(t - last) * 3) : 0;
    const top = tgt.clone().add(v3(0, 16, 0)).add(fwdOf(o.yaw || 0).multiplyScalar(-6));
    const wr = sd => { const sx = sd === 'R' ? 1 : -1; const r = rightOf(o.yaw || 0).multiplyScalar(sx * 1.6); return tgt.clone().add(r).add(v3(0, 2.6, 0)).lerp(top.clone().add(r), up); };
    const handQ = new THREE.Quaternion().setFromAxisAngle(UP, o.yaw || 0).multiply(_q.setFromEuler(_e.set(-PI / 2 - 0.6 + 1.4 * up, 0, 0)));
    stompRig(s, { p: o.p, yaw: o.yaw, ground: o.ground, hip: [0, -1.0 + 0.6 * up - 0.4 * down, 0.8], torso: [0.42 - 0.35 * up + 0.08 * down + I.torso[0], 0, 0], head: [0.1, 0, 0], look: tgt,
      glow: (o.glow ?? 1) * (1 + 0.4 * down), jaw: 0.25 * up, t: o.t0 ?? E.T,
      arms: { L: { wrist: wr('L'), hand: { curl: [1.3, 1.45, 1.15], q: handQ } }, R: { wrist: wr('R'), hand: { curl: [1.3, 1.45, 1.15], q: handQ } } } });
    const steps = hits.map(h => ({ t: h, p: tgt.clone() })); for (const h of hits) SET.stompImpact20(t - h, tgt, { amp: o.amp ?? 1.3, cobbles: false }); return { steps }; };

  // ---- FIST-GRAB + LIFT TO THE MOUTH (line 26)
  // the hand approaches the kid's waist level from his front-side, its thumb up (the wrist bent), closes, lifts in an arc to
  // just in front of the mouth; the mouth glow rises with the distance; the head tilts down to look at him; the jaw opens a crack.
  const fistQ = (yaw, pitch = 0, roll = 0) => new THREE.Quaternion().setFromAxisAngle(UP, yaw).multiply(_q.setFromEuler(_e.set(-PI / 2 + pitch, 0, roll)));
  const holdPose = (s, o, side, wristP, hq, k = {}) => { const sx = side === 'R' ? 1 : -1, oth = side === 'R' ? 'L' : 'R';
    return { arms: { [side]: { wrist: wristP, pole: v3(sx * 1, -0.6, -0.4).applyAxisAngle(UP, o.yaw || 0), hand: { curl: k.curl ?? [1.45, 1.5, 1.2], thumb: k.thumb ?? [1.0, 0.7], q: hq } },
      [oth]: k.oth || { fk: { arm: [-0.25, 0, -sx * 0.1], fore: [-0.5, 0, 0] }, hand: { curl: [1.2, 1.3, 1.0] } } } }; };
  // where the wrist must be for the cavity to sit at C with the hand at world quaternion hq
  const wristFor = (s, side, C, hq) => { const J = s.userData.J; const off = J['Cavity' + side].userData.p0.clone(); return C.clone().sub(off.applyQuaternion(hq)); };
  SET.stompGrab20 = (s, o = {}) => { const t = o.t ?? 0, side = o.side || 'R', sx = side === 'R' ? 1 : -1, yaw = o.yaw || 0, I = idle(s, t);
    const tG = o.tGrab ?? 1.1, tL = o.tLift ?? 1.5, dur = o.dur ?? 2.4, kid = o.kid || 'v29';
    const kidAt = o.kidAt || W(s, o, [sx * 2, 0, 12]); const kidC = kidAt.clone().add(v3(0, 1.1, 0));   // his torso centre (feet + 1.1)
    const mouthW = o.mouthAt || W(s, o, [sx * 1.8, 0, 9.2]).setY(o.p.y + 17.6);   // just short of + under the mouth: the jaw glow reads over Kyle
    const reach = ssr(0, tG, t), close = ssr(tG - 0.12, tG + 0.12, t), lift = ssr(tL, tL + dur, t);
    const crouch = Math.min(1, reach) * (1 - 0.85 * lift);
    // the hand frame: thumb up, the fingers pointing at the kid's side (the hand comes in across him), pitched a touch down
    const kyaw = Math.atan2(kidAt.x - o.p.x, kidAt.z - o.p.z);
    const hq = fistQ(lerp(kyaw, yaw, lift) + sx * 0.0, -0.05, 0);
    const restW = W(s, o, [sx * 10.1, 5, 0.4]);
    const C = kidC.clone().lerp(mouthW, ssr(0, 1, lift)); C.y += Math.sin(PI * lift) * 2.0;
    const approach = C.clone().add(v3(0, 3.5, 0)).add(fwdOf(kyaw).multiplyScalar(-2.5));    // comes in from above-behind the kid
    const wrHold = wristFor(s, side, C, hq), wrApp = wristFor(s, side, approach, hq);
    const wr = t < tG ? restW.clone().lerp(wrApp, ssr(0, tG * 0.7, t)).lerp(wrHold, ssr(tG * 0.55, tG, t)) : wrHold;
    const hp = holdPose(s, o, side, wr, reach > 0.05 ? hq : null, { curl: [lerp(0.25, 1.45, close), lerp(0.25, 1.5, close), lerp(0.2, 1.2, close)], thumb: [lerp(0.2, 1.0, close), lerp(0.1, 0.7, close)] });
    const mouth = lerp(1.2, 4.2, ssr(0.2, 1, lift)) * (1 + 0.15 * Math.sin(t * 11) * lift);
    stompRig(s, { p: o.p, yaw, ground: o.ground, hip: [sx * 0.6 * crouch, -2.2 * crouch, 0.9 * crouch], torso: [0.55 * crouch - 0.1 * lift + I.torso[0], -sx * 0.18 * crouch, 0], head: [0.18 * crouch, 0, 0],
      look: C, lookK: 0.9, jaw: 0.2 + 0.25 * lift, mouth, glow: (o.glow ?? 1) * (1 + 0.3 * lift), t: o.t0 ?? E.T, ...hp });
    if (t >= tG) SET.stompHold20(s, side, kid, { t: o.t0 ?? E.T, face: o.face || 'scared', role: o.role ?? 'brick', yaw: o.kidYaw ?? 0, pose: o.kidPose });
    return { steps: [], held: t >= tG, C }; };
  // hold the kid out at a world point (line 29: swung out over the square, the Door in view; 30: he throws from there)
  SET.stompHoldAt20 = (s, o = {}) => { const t = o.t ?? 0, side = o.side || 'R', sx = side === 'R' ? 1 : -1, yaw = o.yaw || 0, I = idle(s, t);
    const hq = fistQ(yaw + (o.handYaw ?? 0), o.handPitch ?? 0, o.handRoll ?? 0); const C = o.wrist || W(s, o, [sx * 4, 15, 9]);
    const loose = o.open ?? 0;
    const hp = holdPose(s, o, side, wristFor(s, side, C, hq), hq, { curl: [1.45 - 0.9 * loose, 1.5 - 0.9 * loose, 1.2 - 0.8 * loose], thumb: [1.0 - 0.8 * loose, 0.7 - 0.6 * loose] });
    stompRig(s, { p: o.p, yaw, ground: o.ground, hip: [0, -0.3, 0], torso: [0.1 + I.torso[0], -sx * 0.1, 0], look: o.look || C, lookK: 0.8, jaw: o.jaw ?? 0.3, mouth: o.mouth ?? 3.2, glow: o.glow, t: o.t0 ?? E.T, ...hp });
    if (o.kid !== null && loose < 0.6) SET.stompHold20(s, side, o.kid || 'v29', { t: o.t0 ?? E.T, face: o.face || 'scared', role: o.role ?? 'brick', yaw: o.kidYaw ?? 0, pose: o.kidPose });
    return { steps: [], C }; };

  // ---- SWAT: a flat-hand swat (wind-up, hit `target` at `at`, follow through to the ground)
  SET.stompSwat20 = (s, o = {}) => { const t = o.t ?? 0, at = o.at ?? 0.8, side = o.side || 'L', sx = side === 'R' ? 1 : -1, yaw = o.yaw || 0, I = idle(s, t);
    const tgt = o.target || W(s, o, [sx * 6, 5, 11]);
    const wind = W(s, o, [sx * 15, 21, -2]), follow = tgt.clone().add(v3(0, -Math.max(0, tgt.y - groundAt(o, tgt) - 2.2), 0)).add(fwdOf(yaw).multiplyScalar(2.5));
    const a = ssr(0, at * 0.7, t), b = ei(clamp((t - at * 0.7) / (at * 0.3))), c = ssr(at, at + 0.35, t);
    const restW = W(s, o, [sx * 10.1, 5, 0.4]);
    const wr = restW.lerp(wind, a).lerp(tgt.clone().add(v3(0, 1.8, 0)), b).lerp(follow, c);
    // palm down, fingers forward (flat), the hand slapping down
    const hq = new THREE.Quaternion().setFromAxisAngle(UP, yaw - sx * 0.3).multiply(_q.setFromEuler(_e.set(-PI / 2 + 0.2, 0, sx * (PI / 2))));
    stompRig(s, { p: o.p, yaw, ground: o.ground, hip: [sx * 0.5 * a, -0.8 * b - 1.0 * c, 0.6 * b], torso: [0.1 + 0.35 * b + 0.15 * c + I.torso[0], sx * 0.35 * a - sx * 0.6 * b, sx * 0.08 * a], look: tgt, jaw: 0.3 * a,
      glow: o.glow, t: o.t0 ?? E.T, arms: { [side]: { wrist: wr, hand: { curl: [0.05, 0.03, 0.02], spread: 0.35, thumb: [0.1, 0.05], q: b > 0.02 || c > 0 ? hq : null, wrist: [0, 0, 0] } } } });
    const P = follow.clone(); P.y = groundAt(o, P); SET.stompImpact20(t - (at + 0.3), P, { amp: o.amp ?? 0.9 });
    return { steps: [{ t: at + 0.3, p: P }], hitAt: at }; };

  // ---- KNOT-TIE: the two hands take a Stretch kid's arm each, bring them together in front of the chest and twist round each
  // other (the knot), then pull apart a little (tightening). The kids' arm chains (roles20 'stretch') are laid along the curves.
  const chainOf = (id, k) => { const ch = CH[id]; if (!ch) return null; let g = null; ch.g.traverse(n => { if (!g && n.name === 'Stretch_' + k) g = n; }); return g; };
  SET.stretchCurve20 = (id, side, pts, o = {}) => { const k = side === 'R' ? 'Right_Arm' : 'Left_Arm', g = chainOf(id, k); if (!g || !g.visible) return false;
    const cur = new THREE.CatmullRomCurve3(pts, false, 'centripetal'); const segs = g.children, n = segs.length; g.updateMatrixWorld(true);
    const inv = new THREE.Matrix4().copy(g.matrixWorld).invert(), gq = g.getWorldQuaternion(new THREE.Quaternion()).invert(), gs = g.getWorldScale(v3());
    const w = o.w ?? 0.36, L = cur.getLength();
    segs.forEach((m, i) => { const u0 = i / n, u1 = (i + 1) / n, a = cur.getPointAt(u0), b = cur.getPointAt(u1), mid = cur.getPointAt((u0 + u1) / 2);
      const dir = b.clone().sub(a).normalize(); const qw = new THREE.Quaternion().setFromUnitVectors(v3(0, 1, 0), dir);
      m.position.copy(mid.applyMatrix4(inv)); m.quaternion.copy(gq.clone().multiply(qw));
      const last = i === n - 1; m.scale.set((last ? w * 1.15 : w * 0.9) / gs.x, (last ? Math.min(L / n, w * 1.3) : L / n * 1.02) / gs.y, (last ? w * 1.15 : w * 0.9) / gs.z); });
    return true; };
  const shoulderOf = (id, side) => { const ch = CH[id]; const J = side === 'R' ? ch.P.ArmR : ch.P.ArmL; ch.g.updateMatrixWorld(true); return J.getWorldPosition(v3()).add(v3(0, -0.12, 0)); };
  SET.stompKnot20 = (s, o = {}) => { const t = o.t ?? 0, dur = o.dur ?? 1.8, yaw = o.yaw || 0, I = idle(s, t); const [A, B] = o.kids || ['v34', 'k3'];
    const take = ssr(0, 0.5, t), twist = ssr(0.45, dur - 0.3, t), pull = ssr(dur - 0.35, dur, t);
    const K = o.knotAt || W(s, o, [0, 11, 8.5]); const rt = rightOf(yaw), fw = fwdOf(yaw);
    const ang = twist * 2 * PI * 1.25, rr = 1.3 * (1 - 0.5 * pull);
    const hL = K.clone().add(rt.clone().multiplyScalar(-rr * Math.cos(ang) - 1.6 * pull)).add(v3(0, rr * Math.sin(ang), 0));
    const hR = K.clone().add(rt.clone().multiplyScalar(rr * Math.cos(ang) + 1.6 * pull)).add(v3(0, -rr * Math.sin(ang), 0));
    const sa = A && CH[A] ? shoulderOf(A, 'R') : W(s, o, [-6, 1.5, 14]), sb = B && CH[B] ? shoulderOf(B, 'L') : W(s, o, [6, 1.5, 14]);
    // before the take, the hands come down to the kids' raised hands (the arm chain ends: 4.5 m up over each kid)
    const upA = sa.clone().add(v3(0, 4.5, 0)), upB = sb.clone().add(v3(0, 4.5, 0));
    const wl = (o.side === 'R' ? upB : upA).clone().lerp(hL, take), wrr = (o.side === 'R' ? upA : upB).clone().lerp(hR, take);
    const hq = sx => new THREE.Quaternion().setFromAxisAngle(UP, yaw).multiply(_q.setFromEuler(_e.set(-PI / 2 + 0.2, 0, sx * 0.6 + ang * 0.25)));
    stompRig(s, { p: o.p, yaw, ground: o.ground, hip: [0, -0.5, 0.3], torso: [0.2 + I.torso[0], 0, 0], look: K, jaw: 0.1, glow: o.glow, t: o.t0 ?? E.T,
      arms: { L: { wrist: wristFor(s, 'L', wl, hq(-1)), hand: { curl: [1.3, 1.4, 1.1], q: hq(-1) } }, R: { wrist: wristFor(s, 'R', wrr, hq(1)), hand: { curl: [1.3, 1.4, 1.1], q: hq(1) } } } });
    // the arms: kid A's right arm from his shoulder up to the Stomper's left fist, kid B's left arm to its right fist; during the twist
    // each curve winds round the line between the fists (a two-strand knot)
    const curve = (sh, hand, other, phase) => { const pts = [sh, sh.clone().lerp(hand, 0.35).add(v3(0, 1.2, 0))]; const ax = other.clone().sub(hand).normalize();
      const nrm = v3(0, 1, 0).sub(ax.clone().multiplyScalar(ax.y)).normalize(), bin = ax.clone().cross(nrm);
      const loops = 5; for (let k = 1; k <= loops; k++) { const u = k / loops, c = hand.clone().lerp(other, 0.5 * u * twist);
        const a = phase + u * 2 * PI * 1.5 * twist, r = 0.55 * twist * Math.sin(PI * u); pts.push(c.add(nrm.clone().multiplyScalar(r * Math.cos(a))).add(bin.clone().multiplyScalar(r * Math.sin(a)))); }
      if (twist < 0.05) pts.push(hand.clone()); return pts; };
    if (A && CH[A]) SET.stretchCurve20(A, 'R', curve(sa, hL, hR, 0));
    if (B && CH[B]) SET.stretchCurve20(B, 'L', curve(sb, hR, hL, PI));
    return { steps: [], knot: K }; };

  // ---- GET-THROWN: a tumbling ballistic flight over the ridge; the far dust plume after the landing
  SET.stompThrown20 = (s, o = {}) => { const t = o.t ?? 0, dur = o.dur ?? 2.6, from = o.from, to = o.to, apex = o.apex ?? 70, u = clamp(t / dur);
    const p = from.clone().lerp(to, u); p.y = lerp(from.y, to.y, u) + 4 * apex * u * (1 - u);
    const dir = to.clone().sub(from).setY(0).normalize(), axis = v3(-dir.z, 0, dir.x);
    const yaw0 = o.yaw ?? Math.atan2(dir.x, dir.z) + PI;
    const q = new THREE.Quaternion().setFromAxisAngle(axis, (o.spin ?? 3.2) * 2 * PI * u * -1).multiply(new THREE.Quaternion().setFromAxisAngle(UP, yaw0 + 0.6 * u))
      .multiply(_q.setFromAxisAngle(v3(0, 0, 1), 0.4 * Math.sin(u * 5)));
    // the centre of mass at ~13 m: rotate about it, not the feet
    const com = v3(0, 13, 0).applyQuaternion(q); const root = p.clone().sub(com).add(v3(0, 13, 0));
    const fl = t * 9;
    if (t < dur) stompRig(s, { p: root, rootQ: q, glow: (o.glow ?? 1.3), mouth: 3, jaw: 0.45, t: o.t0 ?? E.T, torso: [0.2 * Math.sin(fl), 0, 0.15 * Math.sin(fl * 0.7)],
      feet: { L: { free: true, fk: [[0.9 * Math.sin(fl), 0, -0.3], [-0.6 - 0.4 * Math.sin(fl + 1), 0, 0]] }, R: { free: true, fk: [[-0.9 * Math.sin(fl), 0, 0.3], [-0.6 - 0.4 * Math.sin(fl), 0, 0]] } },
      arms: { L: { fk: { arm: [-2.4 + 0.6 * Math.sin(fl * 1.3), 0, -0.9], fore: [-0.6, 0, 0] }, hand: { curl: 0.2, spread: 0.6 } }, R: { fk: { arm: [-2.4 + 0.6 * Math.sin(fl * 1.1 + 2), 0, 0.9], fore: [-0.6, 0, 0] }, hand: { curl: 0.2, spread: 0.6 } } } });
    else s.visible = false;
    SET.stompPlume20(t - dur, to, { scale: o.plume ?? 2 }); SET.stompImpact20(t - dur, to, { amp: 1.6, dust: 0, cobbles: false });
    return { steps: [{ t: dur, p: to }], land: dur, p }; };
  // carried (dangling + flailing) in a giant's grip: root at p with quaternion q
  SET.stompCarried20 = (s, o = {}) => { const t = o.t ?? 0, fl = t * 8;
    stompRig(s, { p: o.p, rootQ: o.q || new THREE.Quaternion(), glow: o.glow ?? 1.3, mouth: 2.5, jaw: 0.4 + 0.1 * Math.sin(fl), t: o.t0 ?? E.T, torso: [0.1 * Math.sin(fl), 0.1 * Math.sin(fl * 0.6), 0],
      feet: { L: { free: true, fk: [[0.7 * Math.sin(fl), 0, -0.2], [-0.5 - 0.5 * Math.sin(fl + 1), 0, 0]] }, R: { free: true, fk: [[-0.7 * Math.sin(fl), 0, 0.2], [-0.5 - 0.5 * Math.sin(fl), 0, 0]] } },
      arms: { L: { fk: { arm: [-1.6 + 0.8 * Math.sin(fl * 1.2), 0, -0.6], fore: [-0.7, 0, 0] }, hand: { curl: 0.3, spread: 0.6 } }, R: { fk: { arm: [-1.6 + 0.8 * Math.sin(fl * 1.1 + 2), 0, 0.6], fore: [-0.7, 0, 0] }, hand: { curl: 0.3, spread: 0.6 } } } });
    return { steps: [] }; };

  // ---- LOOK UP + LOOK AT EACH OTHER + TURN + RUN (line 34)
  SET.stompLookRun20 = (s, o = {}) => { const t = o.t ?? 0, yaw = o.yaw || 0, tO = o.tOther ?? 1.1, tT = o.tTurn ?? 2.0, I = idle(s, t);
    const runYaw = o.runYaw ?? yaw + PI;
    if (t < tT) { const kU = ssr(0, 0.5, t) * (1 - ssr(tO, tO + 0.25, t)) + ssr(tO + 0.65, tO + 0.85, t) * 0.6, kO = ssr(tO, tO + 0.25, t) * (1 - ssr(tO + 0.65, tO + 0.85, t));
      const tgt = (o.other && kO > kU ? o.other : o.up || W(s, o, [0, 60, 30])); const back = ssr(0, 0.5, t);
      stompRig(s, { p: o.p, yaw, ground: o.ground, hip: [0, -0.3 * back, -0.4 * back], torso: [-0.18 * back + I.torso[0], 0, 0], look: tgt, lookK: Math.max(kU, kO, 0.3), jaw: 0.45 * back * (1 - 0.6 * kO),
        glow: o.glow, t: o.t0 ?? E.T, arms: { L: { fk: { arm: [-0.5 * back, 0, -0.35 * back], fore: [-0.6 * back, 0, 0] }, hand: { curl: 0.4, spread: 0.6 * back } }, R: { fk: { arm: [-0.5 * back, 0, 0.35 * back], fore: [-0.6 * back, 0, 0] }, hand: { curl: 0.4, spread: 0.6 * back } } } });
      return { steps: [] }; }
    // the turn: a quick hop-turn (0.45 s), then the run
    const tr = t - tT; if (tr < 0.45) { const k = ssr(0, 0.45, tr), y = lerp(yaw, runYaw, k), hop = Math.sin(PI * k) * 1.4;
      const p = o.p.clone(); stompRig(s, { p, yaw: y, ground: o.ground, hip: [0, hop - 0.2, 0], torso: [0.2 * k, 0, 0], jaw: 0.4, glow: o.glow, t: o.t0 ?? E.T,
        feet: { L: { at: W(s, { p, yaw: y }, [-4.3, 0, -0.2]).setY(groundAt(o, p) + hop), yaw: y }, R: { at: W(s, { p, yaw: y }, [4.3, 0, -0.2]).setY(groundAt(o, p) + hop), yaw: y } },
        arms: { L: { fk: { arm: [-1.0, 0, -0.5], fore: [-1.0, 0, 0] } }, R: { fk: { arm: [-1.0, 0, 0.5], fore: [-1.0, 0, 0] } } } });
      return { steps: [] }; }
    const r = walkCore(s, { from: o.p, yaw: runYaw, run: true, ground: o.ground, glow: o.glow, phase: 0.0, amp: o.amp ?? 0.7, t0: o.t0 }, tr - 0.45, { jaw: 0.35 });
    SET.stompImpact20(tr - 0.45, o.p.clone().setY(groundAt(o, o.p)), { amp: 0.6 }); return r; };

  // ============================================================================================ square20 compat (marks + block-out pose)
  SET.stomperPose20 = (s, o = {}) => { if (o.reach) return SET.stompReach20(s, { ...o, k: o.reach });
    if (o.walk) { const yaw = o.yaw || 0; const fw = fwdOf(yaw); return walkCore(s, { from: o.p.clone().sub(fw.multiplyScalar(o.walk * 4.2 / PI)), yaw, phase: 0.5 }, o.walk * 4.2 / PI / 4.4); }
    return SET.stompStand20(s, { p: o.p, yaw: o.yaw, crouch: o.crouch || 0, t: E.T }); };
  SET.stomperGlow20 = k => { for (const s of list) s.userData.glowK = k; };   // (the rig takes o.glow per call; kept for square20's marks)
  { const marks = SET.marks20; if (marks) SET.marks20 = (key, o = {}) => { const g = o.glow ?? (key.startsWith('day') || key === 'morning' ? 0.35 : 1.0);
      const L2 = (SET.S20 && SET.S20.MARKS[key]) || []; list.forEach(s => (s.visible = false));
      L2.forEach(([x, z], k) => { const s = list[k]; if (!s) return; const p = SET.sq(x, 0, z); p.y = gy20(p.x, p.z);
        const yaw = (hash(k, 31) - 0.5) * 0.5;
        if (key === 'night3' && o.walk !== false) { walkCore(s, { from: p, yaw, phase: 0.5 + k * 0.37, glow: g, amp: 0.5 }, (o.t || 0)); }
        else SET.stompStand20(s, { p, yaw, t: (o.t ?? E.T) + k * 1.7, crouch: o.crouch ?? 0, glow: g }); }); }; }

  // ============================================================================================ THE GROW (line 32)
  const growScale = SET.growScale20 = k => Math.pow(25, ssr(0, 1, k));
  SET.growK20 = sc => { let a = 0, b = 1; for (let i = 0; i < 40; i++) { const m = (a + b) / 2; if (growScale(m) < sc) a = m; else b = m; } return (a + b) / 2; };
  const crop = {};
  const cropBand = id => { if (crop[id]) return crop[id]; const ch = CH[id]; let tor = null; ch.g.traverse(n => { if (!tor && n.isMesh && /_Torso$/.test(n.name)) tor = n; });
    if (!tor) return null; tor.geometry.computeBoundingBox(); const bb = tor.geometry.boundingBox, sz = bb.getSize(v3()), c = bb.getCenter(v3());
    const skin = new THREE.MeshStandardMaterial({ color: 0xf0c6a2, roughness: 0.7 }), hem = new THREE.MeshStandardMaterial({ color: 0x2f6bc4, roughness: 0.8 });
    const g = new THREE.Group(); g.name = 'Crop20';
    const belly = new THREE.Mesh(new THREE.BoxGeometry(sz.x * 1.012, sz.y * 0.3, sz.z * 1.012), skin); belly.position.set(c.x, bb.min.y + sz.y * 0.15, c.z);
    const rim = new THREE.Mesh(new THREE.BoxGeometry(sz.x * 1.04, sz.y * 0.07, sz.z * 1.04), hem); rim.position.set(c.x, bb.min.y + sz.y * 0.33, c.z);
    const nav = new THREE.Mesh(new THREE.BoxGeometry(sz.x * 0.05, sz.y * 0.04, 0.01), new THREE.MeshStandardMaterial({ color: 0xc89a7a })); nav.position.set(c.x, bb.min.y + sz.y * 0.17, (sz.z > 0 ? bb.min.z : bb.max.z) - 0.006);
    for (const m of [belly, rim, nav]) { m.castShadow = true; g.add(m); } tor.add(g); g.visible = false; return (crop[id] = g); };
  const castGrow20 = SET.grow20;   // (review 0) the cast part's SET.grow20(id, p, ry, k, t, o) (cast20.js: pose + tiptoe + hoodie by k): kept, dispatched below
  const growK = (id, k, o = {}) => { const ch = CH[id]; if (!ch) return 1; const sc = o.scale ?? growScale(k); const g = ch.g; g.updateMatrixWorld(true);
    const gyf = o.gy || SET.gy || ((x, z) => 0); const b0 = new THREE.Box3().setFromObject(g); const F = v3(g.position.x, b0.min.y, g.position.z);
    g.position.sub(F).multiplyScalar(sc).add(F); g.scale.multiplyScalar(sc); g.updateMatrixWorld(true);
    if (SET.groundFeet && !o.noGround) SET.groundFeet(id, gyf);
    const stage = o.stage || (o.crop || k >= (o.cropK ?? 0.8) ? 'crop' : sc < (o.fitAt ?? 1.6) ? 'baggy' : 'fit');
    // cast20's SET.hoodie20(mode, o) dresses Daniel only (no id argument): 'baggy' | 'fit' | 'crop'
    if (SET.hoodie20 && id === 'dan') SET.hoodie20(stage, { rig: false }); else { const c = cropBand(id); if (c) c.visible = stage === 'crop'; }
    return sc; };
  // both signatures: SET.grow20(id, k, o) (this file: scale an already-posed R6) and SET.grow20(id, p, ry, k, t, o) (cast20's)
  SET.grow20 = (id, a, ...r) => (a && a.isVector3 && castGrow20 ? castGrow20(id, a, ...r) : growK(id, a, r[0]));
  // (the fallback crop band is hidden on every other frame: resetChar does not know it; hide it whenever grow20 is not called)
  { const prev = scene.onBeforeRender; let lastT = null; const seen = new Set(); const g0 = SET.grow20;
    SET.grow20 = (id, ...a) => { seen.add(id); lastT = E.T; return g0(id, ...a); };   // (review 2) forward every argument: cast20's 6-arg form
    scene.onBeforeRender = (...a) => { if (lastT !== E.T) for (const id in crop) crop[id].visible = false; if (prev) prev(...a); }; }

  // ============================================================================================ THE GIANT SHADOW (28) + THE LIGHT COLUMN (31)
  const gsp = new THREE.SpotLight(0xfff4e2, 0, 0, 0.75, 0.15, 0);   // decay 0: no fall-off over the 45 m to the south row
  gsp.castShadow = true; gsp.shadow.mapSize.set(2048, 2048);
  gsp.shadow.camera.near = 0.3; gsp.shadow.camera.far = 140; gsp.shadow.bias = -0.0002; gsp.shadow.normalBias = 0.02; gsp.visible = false; gsp.name = 'GiantShadow20';
  E.world.add(gsp, gsp.target);
  const amb = { T: null, list: [] };
  SET.giantShadow20 = (k = 1, o = {}) => { gsp.visible = k > 0; gsp.intensity = (o.power ?? 26) * k;
    if (k <= 0) return; gsp.position.copy(o.from || SET.sq(0, 0.7, -10.4));   // just in front of the Door's planks, far BELOW Daniel's head: his shadow
    // grows with the distance (x8 at 5 m from the Door) and climbs the south-row fronts to the roofs
    gsp.target.position.copy(o.aim || SET.sq(10, 5, 30)); gsp.target.updateMatrixWorld(true); gsp.angle = o.angle ?? 0.75; gsp.penumbra = o.penumbra ?? 0.2;
    // scale the fill lights down for this frame (restored at render end: see the hook below) so the hard shadow reads
    const a = o.ambient ?? 0.25; amb.T = E.T; amb.k = a; };
  { const prev = scene.onBeforeRender; const saved = [];
    scene.onBeforeRender = (...args) => { if (prev) prev(...args);
      for (const [l, i] of saved) l.intensity = i; saved.length = 0;
      if (amb.T === E.T && gsp.visible) { scene.traverse(n => { if (n.isLight && n !== gsp && (n.isHemisphereLight || n.isAmbientLight || n.isDirectionalLight || (n.isPointLight && n.intensity > 0))) { saved.push([n, n.intensity]); n.intensity *= amb.k; } }); }
      else if (amb.T !== E.T) gsp.visible = false; };
    // undo after the frame's render (the next frame's lights start from their own values)
    const prevA = scene.onAfterRender; scene.onAfterRender = (...args) => { if (prevA) prevA(...args); for (const [l, i] of saved) l.intensity = i; saved.length = 0; }; }

  // the column: a glowing core + a soft halo tube along a bent curve (Door -> chest), additive, + a chest flare + a light
  const colCore = new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 1, depthWrite: false, toneMapped: false });
  const colHalo = new THREE.MeshBasicMaterial({ color: 0xfff1c8, transparent: true, opacity: 0.35, depthWrite: false, blending: THREE.AdditiveBlending, toneMapped: false, side: THREE.DoubleSide });
  const colHalo2 = new THREE.MeshBasicMaterial({ color: 0xffd98a, transparent: true, opacity: 0.16, depthWrite: false, blending: THREE.AdditiveBlending, toneMapped: false, side: THREE.DoubleSide });
  const colG = new THREE.Group(); colG.name = 'LightColumn20'; colG.visible = false; E.world.add(colG);
  const core = new THREE.Mesh(new THREE.BufferGeometry(), colCore), halo = new THREE.Mesh(new THREE.BufferGeometry(), colHalo), halo2 = new THREE.Mesh(new THREE.BufferGeometry(), colHalo2);
  [core, halo, halo2].forEach((m, i) => { m.renderOrder = 8 + i; m.frustumCulled = false; colG.add(m); });
  const flareTex = E.canvasTex(128, 128, (g, w, h) => { const r = g.createRadialGradient(w / 2, h / 2, 0, w / 2, h / 2, w / 2); r.addColorStop(0, 'rgba(255,255,255,1)'); r.addColorStop(0.25, 'rgba(255,248,220,0.8)'); r.addColorStop(1, 'rgba(255,220,150,0)'); g.fillStyle = r; g.fillRect(0, 0, w, h); });
  const flare = new THREE.Sprite(new THREE.SpriteMaterial({ map: flareTex, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, toneMapped: false })); flare.renderOrder = 11; colG.add(flare);
  const flare0 = flare.clone(); flare0.material = flare.material.clone(); colG.add(flare0);
  const colLight = new THREE.PointLight(0xfff2d8, 0, 0, 1.2); colG.add(colLight);
  const colState = { T: null, key: '' };
  SET.lightColumn20 = (k = 1, o = {}) => { colState.T = E.T; if (k <= 0) { colG.visible = false; return; } colG.visible = true;
    const A = o.from || (MAP.DoorLight ? MAP.DoorLight.clone() : SET.sq(0, 2, -10.8)), B = o.to || SET.sq(2, 1.4, -3), t = o.t ?? E.T, grow = clamp(o.grow ?? 1);
    const mid = A.clone().lerp(B, 0.5).add(v3(0, o.bend ?? Math.max(4, A.distanceTo(B) * 0.28), 0)).add(o.side || v3(0, 0, 0));
    const curve = new THREE.QuadraticBezierCurve3(A, mid, B);
    const pts = []; for (let i = 0; i <= 48; i++) { const u = (i / 48) * grow; const p = curve.getPoint(u); const w = 0.12 * Math.sin(t * 17 + i * 0.7) * k; p.x += w; p.y += 0.08 * Math.sin(t * 13 + i); pts.push(p); }
    const path = new THREE.CatmullRomCurve3(pts); const wd = (o.width ?? 0.55) * (0.9 + 0.1 * Math.sin(t * 23));
    for (const [m, r] of [[core, wd * 0.45], [halo, wd * 1.05], [halo2, wd * 2.1]]) { m.geometry.dispose(); m.geometry = new THREE.TubeGeometry(path, 64, r, 10, false); }
    colCore.opacity = clamp(k); colHalo.opacity = 0.38 * k; colHalo2.opacity = 0.18 * k;
    const head = curve.getPoint(grow); flare.position.copy(head); const fs = (grow >= 1 ? 6.5 : 4) * k * (0.9 + 0.1 * Math.sin(t * 19)); flare.scale.set(fs, fs, 1); flare.material.opacity = k;
    flare0.position.copy(A); flare0.scale.set(5 * k, 5 * k, 1); flare0.material.opacity = 0.8 * k;
    colLight.position.copy(head); colLight.intensity = (o.light ?? 90) * k; };
  { const prev = scene.onBeforeRender; scene.onBeforeRender = (...a) => { if (colState.T !== E.T) colG.visible = false; if (prev) prev(...a); }; }
  return { list };
}
