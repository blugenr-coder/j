// s17 "Silent After Dark" - THE HARK (web/story/m17/hark17.js). Hark part: the final creature (bpy src/models/t17_hark.py ->
// assets/t17_hark.glb: Torso, Ear (+ its swivel stalk), Thigh, Shin, Knee, Foot, Shoulder, Elbow, Palm, FingerA, FingerB, Knuckle)
// + the rig. EVERYTHING IS A PURE FUNCTION OF THE ARGUMENTS (story time t + word times from W(line, 'word')): nothing is carried
// from frame to frame. Not skinned: rigid parts placed per frame (legs = 2-bone IK of square fence posts with cube knees; arms =
// a smooth tapered "broom handle" tube swept along a filleted path of fixed length 13.8 with a cube ELBOW at half length; four
// two-segment stick fingers per hand).
//
// SCALE: torso 2.6 w x 2.0 h x 1.7 d; legs 5.0 + 5.0; arms 13.8 (+ fingers 1.6); THE EAR 3.6 h x 2.3 w, pivot 1.45 above the torso
// centre. Standing on a house roof the torso centre is ~7.6 above the feet, the ear top ~13 above them: about two houses tall.
//
// LOW LEVEL
//   H.pose(P)   P = { body: v3 (torso centre, world), yaw, pitch, roll | q (THREE.Quaternion, overrides yaw / pitch / roll),
//                     feet: [FL, FR, BL, BR] (world CONTACT points; put them on the roof), feetN: [n..] (optional surface normals;
//                     default: sampled off SET.roofHit), ear: { yaw, pitch, roll } (relative to the torso) | { at: v3 } (aim the
//                     listening side at a world point) + { spin, twitch, squeeze }, armL / armR: ARM (below), handL / handR: HAND,
//                     squash 0..1 (landing), squeeze 0..1 (the well dive: torso narrows to fit the shaft), visible, dust: [t0, feet] }
//               ARM = [p1, .. pn]            world waypoints after the shoulder (filleted polyline; the hand ends 13.8 along it, the
//                                            arm stops early if the path is longer, carries on straight if shorter)
//                   | { to, via: [..], bow: v3, fillet }  the hand lands EXACTLY on `to`: the path S -> (mid + bow * h) -> via.. -> to
//                                            is fitted (h by bisection) so its length is the arm's 13.8 (unreachable: straight at it)
//               HAND = { spread 0..1 (0 = bundled into a 0.3 stick, fits a flue), curl 0..1, feel (t: a finger-feeling wiggle),
//                        dir: v3 (finger direction; default the arm's end tangent), up: v3 (the palm's back) }
//   H.shoulder('L' | 'R', P) -> world shoulder point for pose P (no side effects).  H.earWorld() -> the ear centre after pose().
// STANCES + MOTIONS (each returns a pose P to tweak and pass to H.pose; t = the frame's story time, every other time = a word time)
//   H.stance(key, o)            key = 7 (church) | 6..0 | 'E1' | 'E2' | 'bus' | 'well' (SET.ROOFS): the four feet ON the roof
//                               (raycast, normals for the pads), torso over them; o.yaw (0 = facing +Z = the street side), o.hip
//                               (torso centre over the highest foot, default 7.6), o.dx / o.dz (foot spread), o.shift: [x, z].
//   H.stand(S, t, o)            S standing: a slow breath bob + sway, the ear scanning (o.earAt: listen toward a world point,
//                               o.tTurn: the word it snapped toward it on, with an overshoot), arms resting their fingers on the roof.
//   H.jump(A, B, t, tLand, o)   A -> B roof hop landing on tLand (the THUMP word): o.fly (flight s, default 0.55 + 0.03 * dist, max 1.1),
//                               anticipation crouch 0.32 s before take-off, arc (apex o.apex, default 3 + 0.12 * dist), legs tuck +
//                               reach, arms trail, ear lags; landing squash + leg settle + the dust puff off the shingles (SET.harkDust).
//   H.track(list, t, o)         a whole countdown: list = [[stance, tLand], ...] in order (first tLand may be -Infinity = already there):
//                               the right stand / jump for t.
//   H.earTo(P, target, t, tTurn, o)  set P.ear to swivel toward target (world) from tTurn (eased + overshoot); o.from = the yaw it
//                               turned from; o.cup (0.25) = the cupping tilt. Returns P.
//   H.reachChimney(S, chim, u, o)  the arm down a chimney: chim = flue top (world, SET.ROOFS[k].chim); the torso leans over, the arm
//                               rises over the ridge and plunges straight down the flue; u 0..1 slides it in (depth 0.6 .. o.depth 5.5).
//                               o.side 'R' | 'L'. The fingers bundle.
//   H.roomArm(fb, target, u, t, o)  INSIDE the bedroom: the arm already down the flue comes out of the firebox: fb = { flue: v3 (in the
//                               flue, above the firebox), mouth: v3 (firebox opening centre, floor level + 0.35), out: v3 (unit, into
//                               the room) }; the hand creeps from the mouth (u 0) to target (u 1), fingers feeling (t). Only the arm
//                               is shown (H.pose with P.armOnly). o.pat [t0, t1]: the fingers pat the target.
//   H.sweep(P, a, b, u, o)      the arm (o.side) lowered to the sidewalk sweeping from a to b (world, ground points) as u goes 0 -> 1.
//   H.brush(P, target, u, o)    the fingers brush past target (Daniel's glasses): the hand comes from o.from (dir), the finger tips
//                               slide across target (u 0..1, peak contact at 0.5).
//   H.earDown(S, face, u, o)    the crouch on the well roof: the legs fold high, the torso tips over the eave, the ear comes down
//                               nearly upside down, cocked over (o.tip 2.1 rad from upright, o.lat +-1, o.lean) until its bowl is o.gap (0.45) in front of face (world) at u 1.
//   H.dive(S, well, u, t, o)    into the well: well = the shaft top centre (world, SET.MAP.Well + (0, 0.85, 0)); arm first (u 0-0.4),
//                               then the ear (0.3-0.65), then the body + the folding legs (0.55-1); hidden at u 1.
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
export function hark17(E, ST) {
  const { THREE, PI, v3, world, SET } = E;
  const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
  const sm = (a, b, x) => { const u = clamp((x - a) / (b - a)); return u * u * (3 - 2 * u); };
  const eio = u => (u = clamp(u), u < 0.5 ? 4 * u * u * u : 1 - Math.pow(-2 * u + 2, 3) / 2);
  const eout = u => 1 - Math.pow(1 - clamp(u), 3);
  const lerp = (a, b, u) => a + (b - a) * u;
  const Yv = v3(0, 1, 0);
  // ---------------------------------------------------------------------------------------------------------------- parts
  const GL = E.G && E.G.t17_hark && E.G.t17_hark.scene;
  const part = name => {
    const src = GL && GL.getObjectByName(name);
    if (!src) { console.warn('t17_hark: missing part', name); return new THREE.Mesh(new RoundedBoxGeometry(0.4, 0.4, 0.4, 2, 0.05), black); }
    const o = src.clone(true); o.position.set(0, 0, 0); o.rotation.set(0, 0, 0); o.scale.set(1, 1, 1);
    o.traverse(n => { if (n.isMesh) { n.castShadow = true; n.receiveShadow = true; n.frustumCulled = false; } }); return o; };
  const black = new THREE.MeshStandardMaterial({ color: 0x08080a, roughness: 0.88 });
  if (GL) GL.traverse(n => { if (n.isMesh && n.material) {
    const m = n.material;
    if (m.name === 'HarkEar') { m.vertexColors = true; m.roughness = 0.58; m.userData.r8desat = 1; }   // keep the pink (no world desat)
    if (/HarkBlack|HarkSeam/.test(m.name)) { m.userData.r8desat = 1; m.envMapIntensity = 0.6; } } });
  const g = new THREE.Group(); g.name = 'Hark'; world.add(g); g.visible = false;
  const torsoG = new THREE.Group(); g.add(torsoG);
  const torso = part('Torso'); torsoG.add(torso);
  const earPivot = new THREE.Group(); earPivot.position.y = 1.45; torsoG.add(earPivot);
  const ear = part('Ear'); earPivot.add(ear); SET.harkEar = ear;
  const EAR_C = v3(0, 2.1, 0.05);                       // ear centre (the bowl) in ear space (x EAR_S in the world)
  let EAR_BOX = null;                                   // the ear's box in its own space (lazy, review 1: earDown ground check)
  const EAR_S = 1.3;                                    // the ear is drawn 1.3 x the bpy model: 4.7 h x 3.0 w ("as big as a car door" read big)
  const legs = [0, 1, 2, 3].map(() => { const L = { th: part('Thigh'), sh: part('Shin'), kn: part('Knee'), ft: part('Foot') }; g.add(L.th, L.sh, L.kn, L.ft); return L; });
  // arms: a tapered tube with a fixed vertex count, rebuilt in place every frame
  const AR = 150, RAD = 10, ARM_L = 13.8;
  const mkTube = () => { const pos = new Float32Array((AR + 1) * RAD * 3), nor = new Float32Array((AR + 1) * RAD * 3), idx = [];
    for (let i = 0; i < AR; i++) for (let j = 0; j < RAD; j++) { const a = i * RAD + j, b = i * RAD + (j + 1) % RAD, c = a + RAD, d = b + RAD; idx.push(a, c, b, b, c, d); }
    const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.BufferAttribute(pos, 3)); geo.setAttribute('normal', new THREE.BufferAttribute(nor, 3)); geo.setIndex(idx);
    const mat = (GL && GL.getObjectByName('Forearm') && (GL.getObjectByName('Forearm').material || null)) || black;
    const m = new THREE.Mesh(geo, mat.isMaterial ? mat : black); m.castShadow = m.receiveShadow = true; m.frustumCulled = false; g.add(m); return m; };
  const arms = {}; for (const s of ['L', 'R']) { arms[s] = { tube: mkTube(), sho: part('Shoulder'), elb: part('Elbow'), palm: part('Palm'),
    fin: [0, 1, 2, 3].map(() => { const f = { a: part('FingerA'), k: part('Knuckle'), b: part('FingerB') }; g.add(f.a, f.k, f.b); return f; }) };
    g.add(arms[s].sho, arms[s].elb, arms[s].palm); }
  const HIPS = [v3(-1.05, -0.95, 0.65), v3(1.05, -0.95, 0.65), v3(-1.05, -0.95, -0.65), v3(1.05, -0.95, -0.65)];
  const SHO = { L: v3(-1.5, 0.55, 0.0), R: v3(1.5, 0.55, 0.0) };
  const L1 = 5.0, L2 = 5.0, ANK = 0.3;
  const q = new THREE.Quaternion(), qT = new THREE.Quaternion(), mT = new THREE.Matrix4();
  const torsoQ = P => P.q ? P.q.clone() : new THREE.Quaternion().setFromEuler(new THREE.Euler(P.pitch || 0, P.yaw || 0, P.roll || 0, 'YXZ'));
  const toW = (P, Q, sc, p) => p.clone().multiply(sc).applyQuaternion(Q).add(P.body);
  const scaleOf = P => { const sq = P.squash || 0, sz = P.squeeze || 0; return v3((1 + 0.12 * sq) * (1 - 0.5 * sz), (1 - 0.2 * sq) * (1 + 0.25 * sz), (1 + 0.12 * sq) * (1 - 0.5 * sz)); };
  // rigid rod from a to b (mesh built along +Y from its origin, rest length L0)
  const rod = (m, a, b, L0) => { const d = b.clone().sub(a), L = d.length(); m.position.copy(a); if (L < 1e-5) { m.visible = false; return; }
    m.visible = true; m.quaternion.setFromUnitVectors(Yv, d.multiplyScalar(1 / L)); m.scale.set(1, L / L0, 1); };
  // ---------------------------------------------------------------------------------------------------------------- arm paths
  // filleted polyline -> dense samples [{p, s}] (s = arc length)
  const pathSamples = (pts, fillet = 0.45) => {
    const out = []; let s = 0; const push = p => { if (out.length) s += p.distanceTo(out[out.length - 1].p); out.push({ p, s }); };
    const seg = (a, b) => { const n = Math.max(1, Math.ceil(a.distanceTo(b) / 0.08)); for (let k = out.length ? 1 : 0; k <= n; k++) push(a.clone().lerp(b, k / n)); };
    let cur = pts[0];
    for (let i = 1; i < pts.length; i++) {
      const p = pts[i], nx = pts[i + 1];
      if (!nx) { seg(cur, p); break; }
      const d0 = p.clone().sub(pts[i - 1]), d1 = nx.clone().sub(p), l0 = d0.length(), l1 = d1.length();
      const r = Math.min(fillet, l0 * 0.45, l1 * 0.45); if (r < 1e-3) { seg(cur, p); cur = p; continue; }
      const a = p.clone().addScaledVector(d0, -r / l0), b = p.clone().addScaledVector(d1, r / l1);
      seg(cur, a); const n = 8; for (let k = 1; k <= n; k++) { const u = k / n; push(a.clone().multiplyScalar((1 - u) ** 2).addScaledVector(p, 2 * u * (1 - u)).addScaledVector(b, u * u)); }
      cur = b; }
    return out; };
  const pathLen = S => S[S.length - 1].s;
  // point + tangent at arc length s (extends straight past the end)
  const along = (S, s) => { const n = S.length; if (s >= S[n - 1].s) { const t = S[n - 1].p.clone().sub(S[n - 2].p).normalize(); return { p: S[n - 1].p.clone().addScaledVector(t, s - S[n - 1].s), t }; }
    let lo = 0, hi = n - 1; while (hi - lo > 1) { const m = (lo + hi) >> 1; if (S[m].s <= s) lo = m; else hi = m; }
    const a = S[lo], b = S[hi], u = (s - a.s) / Math.max(1e-6, b.s - a.s); return { p: a.p.clone().lerp(b.p, u), t: b.p.clone().sub(a.p).normalize() }; };
  // arm spec -> waypoint list (fitted)
  const armPoints = (Sh, A) => {
    if (Array.isArray(A)) return [Sh, ...A];
    if (A.ik) { // two bones of 6.9 (shoulder -> ELBOW -> wrist), the elbow bent toward A.pole
      const d = A.to.clone().sub(Sh), D = Math.min(d.length(), ARM_L - 1e-3), dn = d.clone().normalize(), Lb = ARM_L / 2;
      const pole = (A.pole || v3(0, 1, 0)).clone(); const perp = pole.sub(dn.clone().multiplyScalar(pole.dot(dn))); if (perp.lengthSq() < 1e-6) perp.set(0, 1, 0); perp.normalize();
      const a = D / 2, h = Math.sqrt(Math.max(0, Lb * Lb - a * a));
      return [Sh, Sh.clone().addScaledVector(dn, a).addScaledVector(perp, h), Sh.clone().addScaledVector(dn, D)]; }
    const via = A.via || [], to = A.to, bow = A.bow || v3(0, 1, 0);
    const first = via[0] || to, mid = Sh.clone().lerp(first, A.midAt ?? 0.5);
    const mk = h => [Sh, mid.clone().addScaledVector(bow, h), ...via, to];
    const len = h => pathLen(pathSamples(mk(h), A.fillet));
    if (len(0) >= ARM_L) { // too far: bow 0 (nearly straight at it)
      return mk(0); }
    let lo = 0, hi = 14; for (let k = 0; k < 22; k++) { const m = (lo + hi) / 2; if (len(m) < ARM_L) lo = m; else hi = m; }
    return mk((lo + hi) / 2); };
  const tubeR = s => lerp(0.13, 0.095, s / ARM_L);
  const placeArm = (s, Sh, A, HD, t) => {
    const R = arms[s], pts = armPoints(Sh, A), S = pathSamples(pts, A.fillet ?? 0.45);
    const pos = R.tube.geometry.attributes.position.array, nor = R.tube.geometry.attributes.normal.array;
    // parallel-transport frame along the tube
    let { t: T0 } = along(S, 0); let N0 = Math.abs(T0.y) > 0.9 ? v3(1, 0, 0) : v3(0, 1, 0); N0 = N0.sub(T0.clone().multiplyScalar(N0.dot(T0))).normalize();
    let prevT = T0.clone(), N = N0.clone();
    for (let i = 0; i <= AR; i++) { const sArc = ARM_L * i / AR, { p, t: T } = along(S, sArc);
      const ax = prevT.clone().cross(T); if (ax.lengthSq() > 1e-10) { const ang = Math.acos(clamp(prevT.dot(T), -1, 1)); N.applyAxisAngle(ax.normalize(), ang); } prevT = T;
      const B = T.clone().cross(N).normalize(), r = tubeR(sArc);
      for (let j = 0; j < RAD; j++) { const a = 2 * PI * j / RAD, c = Math.cos(a), sn = Math.sin(a), k = (i * RAD + j) * 3;
        const nx = N.x * c + B.x * sn, ny = N.y * c + B.y * sn, nz = N.z * c + B.z * sn;
        pos[k] = p.x + nx * r; pos[k + 1] = p.y + ny * r; pos[k + 2] = p.z + nz * r; nor[k] = nx; nor[k + 1] = ny; nor[k + 2] = nz; } }
    R.tube.geometry.attributes.position.needsUpdate = true; R.tube.geometry.attributes.normal.needsUpdate = true; R.tube.geometry.computeBoundingSphere();
    R.sho.position.copy(Sh); R.sho.quaternion.setFromUnitVectors(Yv, T0);
    const e = along(S, ARM_L / 2); R.elb.position.copy(e.p); R.elb.quaternion.setFromUnitVectors(Yv, e.t); R.elb.scale.setScalar(1.05);
    const w = along(S, ARM_L); placeHand(R, w.p, HD.dir ? HD.dir.clone().normalize() : w.t, HD, t, s);
    return { hand: w.p, tan: w.t, elbow: e.p }; };
  // the surface under a finger segment end b (the roof under it if that roof is below the wrist, else the ground) + a pad
  const onSurf = (a, b, Lr, wrist, ground) => { const gy0 = typeof ground === 'number' ? ground : SET.st(0, 0, 0).y;
    const sy = p => { let y = SET.roofY ? SET.roofY(p.x, p.z) : null; if (y === null || y > wrist.y + 0.1) y = gy0; return y + 0.07; };
    let out = b;
    for (let it = 0; it < 2; it++) { const s = sy(out); if (out.y >= s) return out;
      const h = a.y - s; if (h <= 0) return out.clone().setY(s);
      const hz = out.clone().sub(a).setY(0); if (hz.lengthSq() < 1e-8) hz.set(1, 0, 0); hz.normalize();
      out = a.clone().addScaledVector(hz, Math.sqrt(Math.max(0, Lr * Lr - h * h))); out.y = s; }
    return out; };
  // fingers: a fan of four 2-segment sticks off the palm
  const placeHand = (R, wrist, dir, HD, t, s) => {
    const upHint = HD.up ? HD.up.clone() : (Math.abs(dir.y) > 0.85 ? v3(0, 0, 1) : v3(0, 1, 0));
    const side = dir.clone().cross(upHint).normalize(), back = side.clone().cross(dir).normalize();
    mT.makeBasis(side, dir, back.clone().negate()); R.palm.quaternion.setFromRotationMatrix(mT); R.palm.position.copy(wrist);
    const spread = HD.spread ?? 0.7, curl = HD.curl ?? 0.25, feel = HD.feel, base = wrist.clone().addScaledVector(dir, 0.22);
    R.fin.forEach((f, k) => { const c = k - 1.5, fan = c * 0.26 * spread, sd = 0.07 + 0.03 * spread;
      let w = 0; if (feel !== undefined) w = Math.sin(feel * 5.3 + k * 1.9 + (s === 'L' ? 1 : 0)) * 0.35 + Math.sin(feel * 8.1 + k * 0.7) * 0.15;
      const cu = curl + w * 0.5 + (HD.pat !== undefined ? HD.pat * (0.5 + 0.1 * k) : 0);
      const d1 = dir.clone().applyAxisAngle(back, fan).applyAxisAngle(side, -cu * 0.55).normalize();
      const p0 = base.clone().addScaledVector(side, c * sd); let k1 = p0.clone().addScaledVector(d1, 0.85);
      const d2 = d1.clone().applyAxisAngle(side, -cu * 0.9 - 0.08).normalize(); let tip = k1.clone().addScaledVector(d2, 0.75);
      // review 1: a resting / sweeping hand (HD.ground: true = the street level, or a world y) never pushes its sticks through the
      // roof or the ground: a segment that would end under the surface is swung up to lie on it (same length)
      if (HD.ground !== undefined && HD.ground !== false) { k1 = onSurf(p0, k1, 0.85, wrist, HD.ground); tip = onSurf(k1, tip, 0.75, wrist, HD.ground); }
      rod(f.a, p0, k1, 0.85); rod(f.b, k1, tip, 0.75); f.k.position.copy(k1); f.tip = tip; });
    R.tips = R.fin.map(f => f.tip); };
  // ---------------------------------------------------------------------------------------------------------------- legs
  const footN = (p, given) => { if (given) return given.clone().normalize(); if (!SET.roofHit) return Yv.clone();
    const h = SET.roofHit(p.x, p.z); if (!h || Math.abs(h.point.y - p.y) > 0.12 || !h.face) return Yv.clone();
    const n = h.face.normal.clone().transformDirection(h.object.matrixWorld); return n.y > 0.3 ? n : Yv.clone(); };
  const placeLeg = (L, hip, foot, n, P) => {
    const ank = foot.clone().addScaledVector(n, ANK);
    const d = ank.clone().sub(hip), D = Math.min(d.length(), L1 + L2 - 1e-3), dn = d.clone().normalize();
    let out = hip.clone().sub(P.body).setY(0); if (out.lengthSq() < 1e-6) out.set(0, 0, 1); out.normalize().add(v3(0, P.kneeUp ?? 1.1, 0)); if (P.kneeHint) out.lerp(P.kneeHint, P.kneeHintK ?? 1);
    const perp = out.sub(dn.clone().multiplyScalar(out.dot(dn))); if (perp.lengthSq() < 1e-6) perp.set(0, 1, 0); perp.normalize();
    const a = (L1 * L1 - L2 * L2 + D * D) / (2 * D), h = Math.sqrt(Math.max(0, L1 * L1 - a * a));
    const knee = hip.clone().addScaledVector(dn, a).addScaledVector(perp, h), end = hip.clone().addScaledVector(dn, D);
    rod(L.th, hip, knee, 5.0); rod(L.sh, knee, end, 5.0);
    L.kn.position.copy(knee); L.kn.quaternion.copy(L.th.quaternion);
    // the pad lies on the surface, turned with the body
    q.setFromUnitVectors(Yv, n); qT.setFromAxisAngle(Yv, P.yaw || 0); L.ft.quaternion.copy(q).multiply(qT);
    L.ft.position.copy(end.distanceTo(ank) < 0.05 ? foot : end.clone().addScaledVector(n, -ANK)); return knee; };
  // ---------------------------------------------------------------------------------------------------------------- pose
  const H = SET.hark = { g, torsoG, earPivot, ear, ARM_L, L1, L2, HIPS, SHO,
    shoulder(s, P) { const Q = torsoQ(P); return toW(P, Q, scaleOf(P), SHO[s]); },
    earWorld() { ear.updateWorldMatrix(true, false); return ear.localToWorld(EAR_C.clone()); },
    pose(P) {
      g.visible = P.visible !== false; if (!g.visible) return;
      const Q = torsoQ(P), sc = scaleOf(P);
      torsoG.position.copy(P.body); torsoG.quaternion.copy(Q); torso.scale.copy(sc);
      earPivot.position.set(0, 1.45 * sc.y, 0);
      torso.visible = P.armOnly ? false : true; ear.visible = !P.armOnly && P.earHidden !== true;
      // ear
      const e = P.ear || {}; let ey = e.yaw || 0, ep = e.pitch || 0, er = e.roll || 0;
      if (e.at) { g.updateMatrixWorld(true); const piv = earPivot.getWorldPosition(v3()); const d = e.at.clone().sub(piv).applyQuaternion(Q.clone().invert());
        ey = Math.atan2(d.x, d.z); ep = clamp(Math.asin(clamp(-d.y / Math.max(1e-6, d.length()), -1, 1)) * (e.pk ?? 0.8), -(e.maxPitch ?? 0.9), e.maxPitch ?? 0.9); er = (e.roll ?? 0); }
      ey += (e.spin || 0) + (e.twitch || 0) * 0.12; ep += (e.twitch || 0) * 0.05; er += (e.cup ?? 0);
      earPivot.rotation.set(ep, ey, er, 'YXZ');
      { const z = e.squeeze ?? P.squeeze ?? 0; ear.scale.set(EAR_S * (1 - 0.55 * z), EAR_S * (1 + 0.1 * z), EAR_S); }
      // legs
      for (let i = 0; i < 4; i++) { const L = legs[i]; const show = !P.armOnly && !!P.feet && (!P.legsHidden || !P.legsHidden[i]);
        for (const k of ['th', 'sh', 'kn', 'ft']) L[k].visible = show; if (!show || !P.feet) continue;
        const hip = toW(P, Q, sc, HIPS[i]); placeLeg(L, hip, P.feet[i], footN(P.feet[i], P.feetN && P.feetN[i]), P); }
      // arms
      H.hands = {};
      for (const s of ['L', 'R']) { const R = arms[s], A = P['arm' + s];
        const show = A !== null && !(P.armOnly && P.armOnly !== s) && !(P.armsHidden && P.armsHidden[s]);
        for (const o of [R.tube, R.sho, R.elb, R.palm]) o.visible = show; R.fin.forEach(f => { f.a.visible = f.b.visible = f.k.visible = show; });
        if (!show) continue;
        const Sh = P['root' + s] || toW(P, Q, sc, SHO[s]);
        const AA = A || restArm(P, s, Sh); H.hands[s] = placeArm(s, Sh, AA, P['hand' + s] || AA.hand || {}, P.t); H.hands[s].tips = R.tips; }
      if (P.dust && SET.harkDust) SET.harkDust(P.dust[1], P.dust[0], P.t, P.dust[2] || {});
    } };
  // resting arm: up + out from the shoulder, an elbow out to the side, the fingers resting on the roof (or the ground) ahead
  const restArm = (P, s, Sh) => { const Q = torsoQ(P), sd = s === 'L' ? -1 : 1;
    const side = v3(sd, 0, 0).applyQuaternion(Q).setY(0).normalize(), fwd = v3(0, 0, 1).applyQuaternion(Q).setY(0).normalize();
    // like a third pair of spider legs: the elbow out wide at shoulder height, the forearm angled back in, the fingers resting on
    // the front slope by the corner (or on the ground)
    const hx = P.body.clone().addScaledVector(side, P.armSpan ?? 3.3).addScaledVector(fwd, 2.5 + (P.armReach || 0));
    let y = SET.roofY ? SET.roofY(hx.x, hx.z) : null; if (y === null || y > P.body.y - 1.5) y = (P.groundY ?? 0);
    const to = v3(hx.x, y + 1.05, hx.z);
    return { ik: true, to, pole: v3(0, 0.55, 0).addScaledVector(side, 1.0).addScaledVector(fwd, -0.15), fillet: 0.3,
      hand: { dir: side.clone().multiplyScalar(-0.2).addScaledVector(fwd, 0.75).add(v3(0, -0.6, 0)).normalize(), curl: 0.55, spread: 0.85, ground: P.groundY ?? true } }; };
  // ---------------------------------------------------------------------------------------------------------------- stances
  const DEF = { house: { dx: 2.4, dz: 1.9 }, church: { dx: 2.2, dz: 2.2, z: -23.5 }, bus: { dx: 1.75, dz: 0.62 }, well: { dx: 0.95, dz: 0.5 } };
  H.stance = (key, o = {}) => {
    const r = SET.ROOFS[key]; if (!r) throw new Error('hark stance: no roof ' + key);
    const D = DEF[r.kind] || DEF.house, dx = o.dx ?? D.dx, dz = o.dz ?? D.dz, cz = (D.z ?? r.z) + (o.shift ? o.shift[1] : 0), cx = r.x + (o.shift ? o.shift[0] : 0);
    const feet = [[-dx, dz], [dx, dz], [-dx, -dz], [dx, -dz]].map(([a, b]) => { const w = SET.st(cx + a, 0, cz + b); const y = SET.roofY(w.x, w.z); w.y = y ?? w.y; return w; });
    const feetN = feet.map(f => footN(f));
    const fy = Math.max(...feet.map(f => f.y)), body = SET.st(cx, 0, cz); body.y = fy + (o.hip ?? 7.6);
    return { key, body, feet, feetN, yaw: o.yaw ?? 0, pitch: 0, roll: 0, groundY: SET.st(0, 0, 0).y }; };
  const cloneP = S => ({ ...S, body: S.body.clone(), feet: S.feet.map(f => f.clone()), feetN: S.feetN && S.feetN.map(n => n.clone()) });
  // the ear's swivel toward a target: yaw relative to the torso, eased with an overshoot from tTurn
  const relYaw = (P, target) => { const d = target.clone().sub(P.body); return Math.atan2(d.x, d.z) - (P.yaw || 0); };
  const wrap = a => Math.atan2(Math.sin(a), Math.cos(a));
  H.earTo = (P, target, t, tTurn = -1e9, o = {}) => {
    const ty = relYaw(P, target), from = o.from ?? (P.ear && P.ear.yaw) ?? 0, dur = o.dur ?? 0.7;
    const x = (t - tTurn) / dur, k = x <= 0 ? 0 : x >= 1 ? 1 + 0.12 * Math.sin((x - 1) * 9) * Math.exp(-(x - 1) * 4) : eio(x) * 1.0 + 0.12 * Math.sin(PI * x) * x;
    const dy = target.clone().sub(P.body); const pitch = clamp(-Math.atan2(dy.y - 2, Math.hypot(dy.x, dy.z)) * 0.7, -0.6, 0.6);
    P.ear = { yaw: from + wrap(ty - from) * k, pitch: pitch * clamp(k), roll: (o.cup ?? 0.22) * Math.sin(PI * clamp(x)) + (o.tilt ?? 0) }; return P; };
  H.stand = (S, t, o = {}) => {
    const P = cloneP(S), ph = (o.phase ?? 0);
    P.body.y += 0.14 * Math.sin(t * 1.35 + ph) - 0.05; P.body.x += 0.06 * Math.sin(t * 0.7 + ph); P.roll = 0.025 * Math.sin(t * 0.7 + ph + 1);
    P.pitch = (S.pitch || 0) + 0.02 * Math.sin(t * 1.35 + ph + 0.6); P.t = t;
    if (o.earAt) H.earTo(P, o.earAt, t, o.tTurn ?? -1e9, o);
    else P.ear = { yaw: 0.45 * Math.sin(t * 0.55 + ph) + 0.15 * Math.sin(t * 1.7), pitch: -0.08, roll: 0.06 * Math.sin(t * 0.9) };
    return P; };
  const lerpEar = (a, b, u) => ({ yaw: lerp(a.yaw || 0, b.yaw || 0, u), pitch: lerp(a.pitch || 0, b.pitch || 0, u), roll: lerp(a.roll || 0, b.roll || 0, u) });
  // the arms of pose P as explicit [elbow, hand] waypoints (what pose() would draw for its resting / IK arms)
  const armWP = (P, s) => { const Sh = H.shoulder(s, P), A = P['arm' + s] || restArm(P, s, Sh); const pts = armPoints(Sh, A); return { pts: pts.slice(1), hand: P['hand' + s] || A.hand || {} }; };
  const blendWP = (a, b, u) => { const n = Math.max(a.length, b.length), out = [];
    for (let k = 0; k < n; k++) out.push((a[Math.min(k, a.length - 1)]).clone().lerp(b[Math.min(k, b.length - 1)], u)); return out; };
  H.jump = (A, B, t, tLand, o = {}) => {
    const dist = A.body.distanceTo(B.body), fly = o.fly ?? Math.min(1.1, 0.55 + 0.03 * dist), tOff = tLand - fly, crouch = o.crouch ?? 0.32;
    if (t < tOff - crouch) return H.stand(A, t, o.standA || {});
    if (t >= tLand) { // landed: squash + settle + dust
      const x = t - tLand, P = H.stand(B, t, o.standB || {});
      const dip = -1.5 * Math.sin(Math.min(x, 0.9) * 6.0) * Math.exp(-x * 4.2); P.body.y += dip; P.squash = 0.75 * Math.exp(-x * 7) * (x < 0.05 ? x / 0.05 : 1);
      P.pitch = (P.pitch || 0) + 0.12 * Math.exp(-x * 4) * Math.sin(x * 8);
      if (P.ear) { P.ear.pitch = (P.ear.pitch || 0) + 0.35 * Math.exp(-x * 4.5) * Math.sin(x * 10); }
      if (o.dust !== false) P.dust = [tLand, B.feet, o.dustO || {}];
      return P; }
    const SA = H.stand(A, Math.min(t, tOff), o.standA || {});          // frozen at the take-off moment (no bob in the air)
    if (t < tOff) { // the anticipation crouch (feet planted)
      const x = eio((t - (tOff - crouch)) / crouch), P = H.stand(A, t, o.standA || {});
      P.body.y -= 1.6 * x; P.squash = 0.45 * x; P.pitch = lerp(P.pitch, -0.12, x); P.t = t;
      P.ear = lerpEar(P.ear, { yaw: o.earYaw ?? 0, pitch: 0.25, roll: 0 }, x); return P; }
    const SB = H.stand(B, tLand, o.standB || {});
    const P = cloneP(A); P.t = t;
    const u = (t - tOff) / fly, apex = o.apex ?? (3 + 0.12 * dist);
    const b0 = SA.body.clone().add(v3(0, -1.6, 0)), b1 = SB.body;
    P.body = b0.clone().lerp(b1, eio(u) * 0.3 + u * 0.7); P.body.y += apex * 4 * u * (1 - u);
    P.yaw = lerp(A.yaw, B.yaw, eio(u)); P.squash = lerp(0.45, 0, sm(0, 0.15, u)) - 0.25 * Math.sin(PI * u);   // stretched in the air
    const dir = b1.clone().sub(b0).setY(0).normalize(), rel = v3(dir.x, 0, dir.z).applyAxisAngle(Yv, -P.yaw);
    P.pitch = lerp(-0.12, 0, sm(0, 0.2, u)) + 0.25 * Math.sin(PI * u) * rel.z; P.roll = -0.25 * Math.sin(PI * u) * rel.x;
    // feet: tuck up under the body, then reach for the new roof
    P.feet = A.feet.map((fa, i) => { const ra = fa.clone().sub(b0), rb = B.feet[i].clone().sub(b1);
      const tuck = ra.clone().lerp(rb, 0.5).multiply(v3(0.55, 1, 0.55)); tuck.y = -5.2;
      const r = u < 0.5 ? ra.clone().lerp(tuck, eout(u / 0.5)) : tuck.clone().lerp(rb, eio((u - 0.5) / 0.5));
      return P.body.clone().add(r); });
    P.feetN = P.feet.map((f, i) => (u > 0.92 ? B.feetN[i] : (u < 0.08 ? A.feetN[i] : v3(0, 1, 0))));
    const fe = { yaw: o.earYaw ?? 0, pitch: -0.3 * Math.sin(PI * u) + 0.2 * (1 - u), roll: 0 };
    P.ear = lerpEar(lerpEar({ yaw: o.earYaw ?? 0, pitch: 0.25, roll: 0 }, fe, sm(0, 0.25, u)), SB.ear, sm(0.75, 1, u));
    // arms trail back + up in the air, blended out of the crouch and into the landing rest
    const Q = torsoQ(P);
    const PA = { ...P, body: P.body.clone() }, wA = sm(0, 0.3, u), wB = sm(0.65, 1, u);
    for (const s of ['L', 'R']) { const sd = s === 'L' ? -1 : 1, Sh = H.shoulder(s, P);
      const e = Sh.clone().add(v3(sd * 3.2, 2.8, -1.5).applyQuaternion(Q)), h = Sh.clone().add(v3(sd * 5.2, -4.5 - 1.5 * (1 - Math.sin(PI * u)), 2.0).applyQuaternion(Q));
      const WA = armWP({ ...SA, body: SA.body.clone().add(v3(0, -1.6, 0)), squash: 0.45, pitch: -0.12 }, s), WB = armWP(SB, s), rA = WA.pts, rB = WB.pts;
      const sA = rA.map(p => p.clone().sub(b0).add(P.body)), sB = rB.map(p => p.clone().sub(b1).add(P.body));
      let w = blendWP(sA, [e, h], wA); w = blendWP(w, sB, wB);
      const fd = h.clone().sub(e).normalize(), dA = WA.hand.dir || fd, dB = WB.hand.dir || fd;
      const dir = dA.clone().lerp(fd, wA).lerp(dB, wB).normalize();
      P['arm' + s] = w; P['hand' + s] = { spread: 0.85, curl: lerp(lerp(0.55, 0.5, wA), 0.55, wB), dir }; }
    return P; };
  H.track = (list, t, o = {}) => {
    let k = 0; while (k + 1 < list.length && t >= list[k + 1][1] - (o.fly ?? 1.1) - 0.4) k++;
    if (k === 0 || t < list[k][1] - 10) return H.stand(list[0][0], t, o.stand || {});
    return H.jump(list[k - 1][0], list[k][0], t, list[k][1], o); };
  // ---------------------------------------------------------------------------------------------------------------- reaches
  H.reachChimney = (S, chim, u, o = {}) => {
    const P = cloneP(S), side = o.side || 'R'; P.t = o.t ?? 0;
    // lean the torso toward the chimney and crouch a little more as the arm goes deeper
    const d = chim.clone().sub(S.body).setY(0), dl = d.length(), dn = d.clone().normalize();
    P.body.addScaledVector(dn, Math.min(1.2, dl * 0.25) * eio(u)); P.body.y -= 1.4 * eio(u);
    P.yaw = o.yaw ?? S.yaw; const rel = dn.clone().applyAxisAngle(Yv, -P.yaw); P.pitch = 0.22 * eio(u) * rel.z; P.roll = -0.22 * eio(u) * rel.x;
    const depth = lerp(0.6, o.depth ?? 5.5, eio(u)), lift = lerp(o.lift0 ?? 4.0, o.lift1 ?? 1.6, eio(u));
    P['arm' + side] = { to: chim.clone().add(v3(0, -depth, 0)), via: [chim.clone().add(v3(0, lift, 0)), chim.clone().add(v3(0, 0.15, 0))], bow: v3(0, 1, 0), midAt: 0.5, fillet: 0.55 };
    P['hand' + side] = { spread: 0.0, curl: 0.05, dir: v3(0, -1, 0) };
    H.earTo(P, o.earAt || chim, P.t, -1e9, { cup: 0.3 }); return P; };
  H.roomArm = (fb, target, u, t, o = {}) => {
    const side = o.side || 'R', out = fb.out.clone().normalize();
    const mouthOut = fb.mouth.clone().addScaledVector(out, 0.55), low = fb.mouth.clone().addScaledVector(out, 1.25).add(v3(0, 0.05, 0));   // stays low past the mantel
    const hand = mouthOut.clone().lerp(target, eio(u)); hand.y += 0.25 * Math.sin(PI * u);   // creeping, lifted mid-way
    // the chain: straight down the flue, bend in the firebox, out, a raised elbow-hump, down to the hand; the root sits up the flue
    // exactly as far as the arm's 13.8 leaves over (so the hand ends on `hand`)
    const hump = low.clone().lerp(hand, 0.5); hump.y = Math.max(hump.y, Math.min(fb.mouth.y + 1.0 + 0.4 * u, hand.y + 1.2));
    const vis = u < 0.25 ? [fb.flue, fb.mouth, mouthOut, hand] : [fb.flue, fb.mouth, mouthOut, low.clone().lerp(mouthOut, 1 - sm(0.25, 0.45, u)), hump, hand], Lv = pathLen(pathSamples(vis, 0.3));
    const root = fb.flue.clone().add(v3(0, Math.max(0.5, ARM_L - Lv - 0.02), 0));
    const P = { body: root.clone(), yaw: 0, armOnly: side, t, feet: null };
    P['root' + side] = root;
    P['arm' + side] = vis; P['arm' + side].fillet = 0.3;
    let pat; if (o.pat && t >= o.pat[0] && t <= o.pat[1]) pat = Math.max(0, Math.sin((t - o.pat[0]) * 2 * PI * 2.2)) * 0.9;
    P['hand' + side] = { spread: lerp(0.15, 0.8, eio(u * 1.6)), curl: 0.35, feel: t, pat, ground: (SET.MAP.Bedroom ? SET.MAP.Bedroom.y : 0) + 0.02 };
    return P; };
  H.sweep = (P, a, b, u, o = {}) => { const side = o.side || 'R';
    const g0 = a.clone().lerp(b, eio(u)); g0.y = (o.y ?? a.y) + 0.35;
    const back = a.clone().lerp(b, Math.max(0, eio(u) - 0.25)); back.y = g0.y + 0.05;
    P['arm' + side] = { to: g0, via: [back], bow: v3(0, 1, 0), midAt: 0.45, fillet: 0.6 };
    P['hand' + side] = { spread: 0.85, curl: 0.15, feel: P.t, dir: b.clone().sub(a).setY(-0.15).normalize(), ground: P.groundY ?? true }; return P; };
  H.brush = (P, target, u, o = {}) => { const side = o.side || 'R', from = (o.from || v3(1, 0, 0)).clone().normalize();
    const across = o.across ? o.across.clone().normalize() : from.clone().cross(Yv).normalize();
    // the hand hovers 1.3 back along `from`, sliding across so the finger tips sweep over the target
    const k = (u - 0.5) * 0.9, wrist = target.clone().addScaledVector(from, 1.35).addScaledVector(across, k).add(v3(0, 0.25, 0));
    P['arm' + side] = { to: wrist, via: o.via || [], bow: v3(0, 1, 0), midAt: 0.5, fillet: 0.6 };
    P['hand' + side] = { spread: 0.55, curl: 0.25 + 0.15 * Math.sin(PI * u), dir: from.clone().negate().add(v3(0, -0.12, 0)).normalize(), feel: (P.t || 0) * 0.4 };
    return P; };
  H.earDown = (S, face, u, o = {}) => {
    // the end pose is solved backwards from the face: the ear's bowl hangs o.gap (0.45) in front of it, the ear nearly upside down
    // (its top toward the well), the torso tipped over the roof edge above it (ear tilted o.rel = 0.85 on its stalk), the legs
    // folded high behind on the roof. u 0 = standing (S), 1 = the ear at her face.
    const P = cloneP(S); P.t = o.t ?? 0; const x = eio(u);
    const fwd = face.clone().sub(S.body).setY(0).normalize();
    const C = face.clone().addScaledVector(fwd, -(o.gap ?? 0.45));
    const lat = fwd.clone().cross(Yv).multiplyScalar(o.lat ?? 1), tip = o.tip ?? 2.1;   // the ear cocked over on its side (tip rad from upright)
    const eUp = lat.clone().multiplyScalar(Math.sin(tip)).addScaledVector(Yv, Math.cos(tip)).addScaledVector(fwd, o.lean ?? 0.4).normalize();   // top toward her: the torso sits back over the well
    const eZ = fwd.clone().addScaledVector(eUp, -fwd.dot(eUp)).normalize(), eX = eUp.clone().cross(eZ).normalize();
    const Qe = new THREE.Quaternion().setFromRotationMatrix(new THREE.Matrix4().makeBasis(eX, eUp, eZ));
    { const top = C.clone().addScaledVector(eUp, 2.25 * EAR_S / 1.3); const gy = (o.groundY ?? S.groundY ?? 0) + 0.15; if (top.y < gy) C.y += gy - top.y;   // the ear's tip never into the ground
      // review 1: nor any other part of it (lobe, rim): the lowest corner of the ear's local box, turned as at u 1
      if (!EAR_BOX) { ear.updateWorldMatrix(true, true); const inv = ear.matrixWorld.clone().invert(); EAR_BOX = new THREE.Box3().setFromObject(ear).applyMatrix4(inv); }
      let lo = Infinity; for (let k = 0; k < 8; k++) { const c = v3(k & 1 ? EAR_BOX.max.x : EAR_BOX.min.x, k & 2 ? EAR_BOX.max.y : EAR_BOX.min.y, k & 4 ? EAR_BOX.max.z : EAR_BOX.min.z);
        lo = Math.min(lo, C.y + c.sub(EAR_C).multiplyScalar(EAR_S).applyQuaternion(Qe).y); }
      if (lo < gy) C.y += gy - lo; }
    const a = o.rel ?? 0.85, Qt = Qe.clone().multiply(new THREE.Quaternion().setFromAxisAngle(v3(1, 0, 0), -a));
    const pivot = C.clone().sub(EAR_C.clone().multiplyScalar(EAR_S).applyQuaternion(Qe));
    const bodyEnd = pivot.clone().sub(v3(0, 1.45, 0).applyQuaternion(Qt));
    const yaw = Math.atan2(fwd.x, fwd.z), Q0 = new THREE.Quaternion().setFromEuler(new THREE.Euler(0, yaw, 0, 'YXZ'));
    P.q = Q0.slerp(Qt, x); P.yaw = yaw;
    P.body = S.body.clone().lerp(bodyEnd, x); P.body.y += 1.2 * Math.sin(PI * x);     // up and over the eave, then down
    P.ear = { yaw: 0, pitch: a * x, roll: (o.cup ?? 0.1) * Math.sin(PI * u) + (o.twitch ? 0.05 * Math.sin((o.t ?? 0) * 13) : 0) };
    P.kneeUp = 1.1 + 1.2 * x;
    H.earGoal = C; return P; };
  H.dive = (S, well, u, t, o = {}) => {
    const P = cloneP(S); P.t = t;
    const side = o.side || 'R', fwd = o.fwd ? o.fwd.clone().normalize() : v3(0, 0, 1);
    // the body path: up off the tiny roof, out in front of it, then head (ear) first under the eave (2.55) and over the ring (0.85)
    // into the shaft; the legs follow along the same path (they never cut through the roof)
    const pts = [S.body.clone(), S.body.clone().addScaledVector(fwd, 1.2).add(v3(0, 0.5, 0)), well.clone().addScaledVector(fwd, 2.3).add(v3(0, 5.2, 0)),
      well.clone().addScaledVector(fwd, 1.25).add(v3(0, 1.05, 0)), well.clone().add(v3(0, -1.6, 0)), well.clone().add(v3(0, -8, 0)), well.clone().add(v3(0, -20, 0))];
    const path = new THREE.CatmullRomCurve3(pts, false, 'centripetal'), PL = path.getLength();
    const s0 = sm(0.3, 1.0, u), sArc = s0 * 0.985 * PL;
    const at = path.getPointAt(sArc / PL), tg = path.getTangentAt(Math.min(0.999, (sArc + 0.6) / PL));
    P.body = at;
    // the torso's up (the ear) pitches forward to lead along the path
    const lead = sm(0.28, 0.5, u), up = Yv.clone().lerp(tg, lead).normalize();
    const yawQ = new THREE.Quaternion().setFromAxisAngle(Yv, S.yaw || 0);
    P.q = new THREE.Quaternion().setFromUnitVectors(Yv, up).multiply(yawQ);
    P.squeeze = sm(3.6, 1.2, at.distanceTo(well));
    const earC = at.clone().addScaledVector(up, 1.45 + 2.7);
    const eq = sm(2.2, 0.7, Math.hypot(earC.x - well.x, earC.z - well.z) + Math.max(0, earC.y - well.y - 0.5));
    // first the ear tips down toward the hole and twitches, then it lines up with the torso and folds into the shaft
    const E0 = H.earTo({ ...P, yaw: S.yaw || 0, body: S.body }, well, t, -1e9, { cup: 0.25 }).ear;
    P.ear = { yaw: (E0.yaw + 0.18 * Math.sin(t * 11) * (1 - sm(0.2, 0.3, u))) * (1 - lead), pitch: (E0.pitch + 0.5 * sm(0, 0.25, u)) * (1 - lead), roll: E0.roll * (1 - lead), squeeze: eq };
    // legs: planted until the body leaves, then trailing along the path behind the hips, bundled like a closing umbrella
    const fold = sm(0.38, 0.62, u);
    const trail = Math.max(0, sArc - 8.6) / PL, tp = path.getPointAt(trail), tt2 = path.getTangentAt(trail);
    const sx = v3(1, 0, 0).applyQuaternion(P.q), sz = v3(0, 0, 1).applyQuaternion(P.q);
    P.feet = S.feet.map((f, i) => { const c = (i % 2 ? 1 : -1) * 0.22, cz = (i < 2 ? 1 : -1) * 0.22;
      return f.clone().lerp(tp.clone().addScaledVector(sx, c).addScaledVector(sz, cz).addScaledVector(tt2, -0.4), fold); });
    P.feetN = P.feet.map((f, i) => (fold < 0.02 ? S.feetN[i] : up.clone().negate()));
    P.kneeHint = fwd.clone().add(v3(0, 0.3, 0)); P.kneeHintK = fold;
    // arm first: over the front eave, then straight down into the shaft
    const ua = sm(0.0, 0.3, u);
    P['arm' + side] = { to: well.clone().add(v3(0, -lerp(0.3, 6.0, ua), 0)), via: [well.clone().addScaledVector(fwd, 1.35).add(v3(0, lerp(2.2, 1.4, ua), 0)), well.clone().add(v3(0, 0.3, 0))], bow: fwd.clone().add(v3(0, 1, 0)).normalize(), midAt: 0.5, fillet: 0.45 };
    P['hand' + side] = { spread: 0, curl: 0.05, dir: v3(0, -1, 0) };
    const other = side === 'R' ? 'L' : 'R';
    if (u > 0.4) { const ub = sm(0.4, 0.7, u); P['arm' + other] = { to: well.clone().add(v3(0, -lerp(0.5, 6, ub), 0)), via: [well.clone().addScaledVector(fwd, 1.3).add(v3(0, 1.3, 0)), well.clone().add(v3(0, 0.3, 0))], bow: fwd.clone(), fillet: 0.45 }; P['hand' + other] = { spread: 0, curl: 0 }; }
    // gone below the rim: not drawn (the shaft is dark)
    P.visible = u < 0.999; P.legsHidden = P.feet.map(f => f.y < well.y - 2.0);
    return P; };
  return H;
}
