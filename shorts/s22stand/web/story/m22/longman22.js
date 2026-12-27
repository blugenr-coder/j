// s22 THE LONG MAN rig (web/story/m22/longman22.js) on the modelled GLB assets/t22_longman.glb (src/models/t22_longman.py).
// Same node contract + pose API as the design block-out (town22.js longMan22), so anything staged on the block-out keeps working;
// plus the MOTION helpers the acts need. EVERYTHING here is a pure function of its arguments (the acts pass word-keyed times:
// t0 = W(line, 'word')); no state is carried between frames.
//
//   const LM = longMan22GLB(E)      build once (replaces SET.LM22). LM.root (Group 'LongMan22', userData.qaProp = true), LM.N (joints)
//   LM.pose(o)                      o = { p (feet centre, world), ry, drop, hip, spine, neck, twist, head: [pitch, yaw],
//                                     legs: { L, R } (foot sole targets, world; 2-bone IK, knees forward; feet the legs cannot
//                                     reach lower the hips: LM.autoDrop), arms: { L|R: { at (wrist, world) | atRel (wrist rel. to the
//                                     shoulder in the body's yaw frame: x right, y up, z FORWARD), pole, hand: { f (finger dir), n (palm
//                                     normal) }, curl: [a, b, c] | number, fingerK: [4], fingers: [[a, b, c] x 4] (explicit), spread,
//                                     thumb } } }
//   LM.poseHeadAt(o, target, feetRel)   the head centre on a point (the window look-in): solves drop + root, feet at root + feetRel
//   LM.mix(A, B, w)                 blend two pose objects (numbers / arrays / Vector3 lerp, nested): every transition = an eased w
//   LM.ramp(t, t0, dur)             smoothstep 0..1 over [t0, t0 + max(dur, 0.25)] (never a one-frame switch)
//   --- motions (each returns the pose object it applied; mix them with LM.mix before LM.pose when blending) ---
//   LM.walkPose(t, o)               slow long strides along a straight line: o { from, ry, t0, steps, T 1.6, L 4.5, lift 1.1, gauge 0.8 }:
//                                   the planted foot NEVER moves (each plant is a fixed point of the step index), the hips travel
//                                   on a smooth curve; starts and ends with the feet together (eased). LM.walkPlants(o) = the plant
//                                   times (a THUD each) + positions.
//   LM.reachPose(o, u)              lean in + the hand to a window: o { base (body pose), side, win: { c (opening centre on the OUTER
//                                   wall plane), n (outward normal), w, h }, depth 0.55, from 1.8 }, u 0 (tips 'from' m outside) .. 1
//                                   (tips 'depth' m inside the opening). Index + middle straight, ring + little curled (fit 1.2 x 0.74).
//   LM.lookAround(t, t0, amp)       head yaw for the head-in-the-window look (eased in, slow, pure in t)
//   LM.holdArm(side, C, n, o)       the GRAB / CARRY / SQUEEZE / RELEASE hand: the person's torso centre C, palm normal n (horizontal,
//                                   palm -> body; the body faces +n, her back to the palm, thumb on top). o { close 0..1 (open ->
//                                   wrapped; the joints close proximal first so the fingers wrap the OUTSIDE), squeeze 0..1, ringY }.
//                                   Returns the arm entry for pose({ arms: { [side]: ... } }). The torso stays a measured 4-6 cm inside
//                                   the loop (squeeze: 1-2 cm), never touched by a finger.
//   LM.bodyRy(n)                    the held body's rotY (faces +n)
//   LM.fallY(t, t1, g)              the drop after a release (0 before t1)
//   LM.tapArm(side, target, nrm, t, tTouch, o)   ONE finger (the index; a slight joint curl, o.idx) out, the others curled: the tip reaches target at
//                                   tTouch with zero speed (smoothstep in |t - tTouch|), nrm = the surface normal (tip comes from +nrm)
//   --- measures (QA / tests) ---
//   LM.tips(side), LM.hand(side), LM.box(), LM.fingerSegs(side) -> [{ name, a: v3, b: v3, r }] (finger + thumb capsules),
//   LM.clearOBB(side, B) -> min distance (finger surface to oriented box { c, ax[3], h[3] }, SET.partBox format; < 0 = inside)
//   LM.loopCentre(side) -> the measured centre of the index + middle ring
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
let GLB = null;
try { GLB = await new GLTFLoader().loadAsync(new URL('../../../assets/t22_longman.glb', import.meta.url).href); } catch (e) { console.warn('longman22: no t22_longman.glb', e); }

export function longMan22GLB(E, opt = {}) {
  const { THREE, v3, world, SET } = E;
  if (!GLB) throw new Error('longman22: assets/t22_longman.glb missing (python3 src/models/t22_longman.py)');
  // ---- material: matte black + a faint, thin, view-dependent cold rim (the block-out's injection, tightened: a cut-out with an edge)
  const rim = new THREE.Color(opt.rim ?? 0x6a86d8);
  // fix list (redesign): the organic GLB (round tapered limbs, sinew ridges, a real hand, an egg head) + a material that lets light RAKE
  // across that shape: a touch less rough (a faint specular glint on ridges / knuckles / the skull), a fine fibrous grain (a bump from
  // a value noise in the mesh's own coordinates, stretched along the limb, faded out where it would alias: no shimmer), the thin cold
  // rim as before. The head gets a faint sheen (roughness 0.5). Both materials share ONE uRim / uRimK uniform object, so the acts'
  // rimK() (they write mat.userData.sh.uniforms.uRimK.value on whichever Long Man material they find) drives the whole figure.
  const U = { uRim: { value: rim }, uRimK: { value: opt.rimK ?? 0.55 }, uGrain: { value: opt.grain ?? 0.55 } };
  const mkMat = (rough, key) => { const m = new THREE.MeshStandardMaterial({ color: 0x08080b, roughness: rough, metalness: 0.0, envMapIntensity: opt.env ?? 0.12 });   // review22_0: env 0.12 (the look's env map gave grazing limbs a navy sheen)
    m.onBeforeCompile = sh => { Object.assign(sh.uniforms, U);
      sh.vertexShader = 'varying vec3 vLp;\n' + sh.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\n  vLp = position;');
      sh.fragmentShader = 'uniform vec3 uRim; uniform float uRimK; uniform float uGrain; varying vec3 vLp;\n' +
        'float lmH(vec3 p){ return fract(sin(dot(p, vec3(127.1, 311.7, 74.7))) * 43758.5453); }\n' +
        'float lmN(vec3 p){ vec3 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f);\n' +
        '  return mix(mix(mix(lmH(i), lmH(i + vec3(1,0,0)), f.x), mix(lmH(i + vec3(0,1,0)), lmH(i + vec3(1,1,0)), f.x), f.y),\n' +
        '             mix(mix(lmH(i + vec3(0,0,1)), lmH(i + vec3(1,0,1)), f.x), mix(lmH(i + vec3(0,1,1)), lmH(i + vec3(1,1,1)), f.x), f.y), f.z); }\n' +
        sh.fragmentShader.replace('#include <normal_fragment_maps>', `#include <normal_fragment_maps>
      { vec3 q = vLp * vec3(9.0, 1.6, 9.0);                                    // fibres run along the limb (mesh y = the limb axis)
        float h = lmN(q) * 0.65 + lmN(q * 2.3 + 7.1) * 0.35;
        float fw = length(fwidth(q));                                           // texel footprint: fade the grain before it aliases
        float k = uGrain * 0.02 * (1.0 - smoothstep(0.35, 0.9, fw));
        vec3 dpx = dFdx(-vViewPosition), dpy = dFdy(-vViewPosition); float dhx = dFdx(h) * k, dhy = dFdy(h) * k;
        vec3 r1 = cross(dpy, normal), r2 = cross(normal, dpx); float det = dot(dpx, r1);
        if (abs(det) > 1e-9 && k > 1e-5) { vec3 g = sign(det) * (dhx * r1 + dhy * r2); normal = normalize(abs(det) * normal - g); } }`)
        .replace('#include <emissivemap_fragment>', `#include <emissivemap_fragment>
      { float rf = pow(1.0 - clamp(abs(dot(normalize(normal), normalize(vViewPosition))), 0.0, 1.0), 6.0); totalEmissiveRadiance += uRim * rf * uRimK; }`);
      m.userData.sh = sh; };
    m.customProgramCacheKey = () => key; return m; };
  const mat = mkMat(0.72, 'lm22rimglb7'); mat.name = 'LongManBlack';      // review22_0: rim exponent 6 (k 0.55): a THIN cold edge
  const matHead = mkMat(0.5, 'lm22rimglb7h'); matHead.name = 'LongManHead';
  const root = GLB.scene.clone(true); root.name = opt.name || 'LongMan22'; world.add(root);
  const N = {}; const byName = {};
  root.traverse(n => { byName[n.name] = n; if (n.isMesh) { n.material = n.name === 'Head_m' ? matHead : mat; n.castShadow = true; n.receiveShadow = false; n.userData.lm22 = true; } });
  // the GLB's own Root node is the rig root's child; keep it at the origin
  const J = nm => { const j = byName[nm]; if (!j) throw new Error('longman22: node ' + nm + ' missing'); j.userData.len = j.userData.len ?? 0; return j; };
  for (const nm of ['Hips', 'Spine', 'Chest', 'Neck', 'Head']) N[nm] = J(nm);
  for (const s of ['L', 'R']) {
    for (const nm of ['Shoulder', 'UpperArm', 'ForeArm', 'Hand', 'Thigh', 'Shin', 'Foot']) N[nm + s] = J(nm + s);
    N['F' + s] = [0, 1, 2, 3].map(k => ({ a: J(`F${k + 1}a${s}`), b: J(`F${k + 1}b${s}`), c: J(`F${k + 1}c${s}`), tip: J(`F${k + 1}tip${s}`) }));
    N['Thumb' + s] = { a: J(`Thumb${s}a`), b: J(`Thumb${s}b`) };
    N['Thumb' + s].a.rotation.z = (s === 'L' ? -1 : 1) * 0.6;    // rest splay (the block-out's)
  }
  // every joint: its own mesh first (children[0]: the block-out layout the design probes read)
  root.traverse(n => { const m = n.children.find(c => c.isMesh && c.name === n.name + '_m'); if (m && n.children[0] !== m) { n.remove(m); n.children.unshift(m); m.parent = n; } });
  root.userData.qaProp = true;      // the QA prop probe: fingers vs people (whitelist the held one with qaHeldBy / SET.qaAllow22)
  const HIPS_Y = N.Hips.position.y;
  const REST = []; root.traverse(n => REST.push([n, n.position.clone(), n.quaternion.clone()]));
  const qp = new THREE.Quaternion(), DOWN = v3(0, -1, 0), UP = v3(0, 1, 0);
  const aimJ = (j, dirW, zW) => { j.parent.updateMatrixWorld(true); j.parent.getWorldQuaternion(qp);
    let wq; if (zW) { const y = dirW.clone().normalize().negate(), z = zW.clone().sub(y.clone().multiplyScalar(zW.dot(y))).normalize(), x = v3().crossVectors(y, z);
      wq = new THREE.Quaternion().setFromRotationMatrix(new THREE.Matrix4().makeBasis(x, y, z)); }
    else wq = new THREE.Quaternion().setFromUnitVectors(DOWN, dirW.clone().normalize());
    j.quaternion.copy(qp.invert().multiply(wq)); j.updateMatrixWorld(true); };
  const wpos = j => { j.updateMatrixWorld(true); return j.getWorldPosition(v3()); };
  const ik2 = (j1, j2, T, pole) => { const S = wpos(j1), a = j1.userData.len, b = j2.userData.len; const D = T.clone().sub(S); const d = Math.min(D.length(), (a + b) * 0.995); D.normalize();
    const x = (a * a - b * b + d * d) / (2 * d), h = Math.sqrt(Math.max(0, a * a - x * x));
    const pp = (pole || v3(0, 0, -1)).clone(); pp.sub(D.clone().multiplyScalar(pp.dot(D))); if (pp.lengthSq() < 1e-8) pp.set(0, 0, -1); pp.normalize();
    const El = S.clone().addScaledVector(D, x).addScaledVector(pp, h), Tc = S.clone().addScaledVector(D, d);
    aimJ(j1, El.clone().sub(S)); aimJ(j2, Tc.clone().sub(El)); return { elbow: El, end: Tc }; };
  const sm = (a, b, x) => { const u = Math.min(1, Math.max(0, (x - a) / (b - a))); return u * u * (3 - 2 * u); };
  const yawV = (ry, x, y, z) => v3(x, y, -z).applyAxisAngle(UP, ry);     // body frame (x right, y up, z FORWARD) -> world
  const CLOSED = [1.45, 1.62, 1.45];
  // an iterative wrist solve never runs away: the wrist target stays within 99 % of the arm's reach from the shoulder
  const clampReach = (side, w) => { const sh = N['Shoulder' + side].getWorldPosition(v3()), d = w.clone().sub(sh), R = 0.99 * (N['UpperArm' + side].userData.len + N['ForeArm' + side].userData.len);
    if (d.length() > R) w.copy(sh.addScaledVector(d.normalize(), R)); return w; };

  const LM = { root, N, mat, HIPS_Y, sm,
    reset() { for (const [n, p, qq] of REST) { n.position.copy(p); n.quaternion.copy(qq); } root.visible = true; },
    ramp: (t, t0, dur = 0.25) => sm(t0, t0 + Math.max(0.25, dur), t),
    mix(A, B, w) { if (w <= 0) return A; if (w >= 1) return B; const out = {};
      for (const k of new Set([...Object.keys(A || {}), ...Object.keys(B || {})])) { const a = A ? A[k] : undefined, b = B ? B[k] : undefined;
        if (a === undefined) { out[k] = b; continue; } if (b === undefined) { out[k] = a; continue; }
        if (typeof a === 'number' && typeof b === 'number') out[k] = a + (b - a) * w;
        else if (a && a.isVector3) out[k] = a.clone().lerp(b, w);
        else if (Array.isArray(a) && Array.isArray(b)) out[k] = a.map((x, i) => (typeof x === 'number' ? x + (b[i] - x) * w : Array.isArray(x) ? x.map((y, j) => y + (b[i][j] - y) * w) : (w < 0.5 ? x : b[i])));
        else if (typeof a === 'object' && typeof b === 'object' && a && b) out[k] = LM.mix(a, b, w);
        else out[k] = w < 0.5 ? a : b; }
      return out; },
    pose(o = {}) { LM.reset(); root.position.copy(o.p || v3()); root.rotation.set(0, o.ry || 0, 0);
      N.Hips.position.y = HIPS_Y + (o.drop || 0);
      N.Hips.rotation.x = -(o.hip || 0); N.Spine.rotation.x = -(o.spine || 0) * 0.5; N.Chest.rotation.x = -(o.spine || 0) * 0.5; N.Neck.rotation.x = -(o.neck || 0);
      if (o.hipRoll) N.Hips.rotation.z = o.hipRoll;
      if (o.twist) N.Chest.rotation.y = o.twist;
      if (o.head) { N.Head.rotation.x = -(o.head[0] || 0); N.Head.rotation.y = o.head[1] || 0; }
      root.updateMatrixWorld(true);
      const ry = o.ry || 0, fwd = v3(0, 0, -1).applyAxisAngle(UP, ry);
      LM.autoDrop = 0;
      if (o.legs) { let need = 0; for (const s of ['L', 'R']) { const lg = o.legs[s]; if (!lg) continue; const Jp = wpos(N['Thigh' + s]), A = lg.clone().add(v3(0, 0.5, 0)), Lr = 0.985 * (N['Thigh' + s].userData.len + N['Shin' + s].userData.len);
          const hz = Math.hypot(Jp.x - A.x, Jp.z - A.z), vy = Math.sqrt(Math.max(0, Lr * Lr - hz * hz)); need = Math.max(need, (Jp.y - A.y) - vy); }
        if (need > 0) { N.Hips.position.y -= need; root.updateMatrixWorld(true); } LM.autoDrop = need; }
      for (const s of ['L', 'R']) { const lg = o.legs && o.legs[s];
        if (lg) { const ankle = lg.clone().add(v3(0, 0.5, 0)), ko = o.kneeOut || 0, side = v3(s === 'L' ? -1 : 1, 0, 0).applyAxisAngle(UP, ry);
          const kp = fwd.clone().multiplyScalar(1 - ko).addScaledVector(side, ko); ik2(N['Thigh' + s], N['Shin' + s], ankle, kp);
          const ff = fwd.clone().multiplyScalar(1 - 0.6 * ko).addScaledVector(side, 0.6 * ko).normalize(); aimJ(N['Foot' + s], v3(0, -1, 0), ff.negate()); }
        const ar = o.arms && o.arms[s]; if (!ar) continue;
        let at = ar.at; if (!at && ar.atRel) { const r = ar.atRel; at = wpos(N['Shoulder' + s]).add(yawV(ry, r.x, r.y, r.z)); }
        if (at) ik2(N['UpperArm' + s], N['ForeArm' + s], at, ar.pole || fwd.clone().negate().add(v3(0, -0.3, 0)));
        const hd = N['Hand' + s]; if (ar.hand) aimJ(hd, ar.hand.f, ar.hand.n.clone().negate());
        const sx = s === 'L' ? -1 : 1;
        N['F' + s].forEach((f, k) => { let c3;
          if (ar.fingers) c3 = ar.fingers[k];
          else { const cu = Array.isArray(ar.curl) ? ar.curl : [ar.curl ?? 0.15, (ar.curl ?? 0.15) * 1.1, (ar.curl ?? 0.15) * 0.9]; const w = ar.fingerK ? ar.fingerK[k] : 1; c3 = [cu[0] * w, cu[1] * w, cu[2] * w]; }
          f.a.rotation.set(c3[0], 0, -sx * (ar.spread || 0) * (k - 1.5) * 0.12); f.b.rotation.x = c3[1]; f.c.rotation.x = c3[2]; });
        const th = N['Thumb' + s]; th.a.rotation.x = (ar.thumb ?? 0.4); th.b.rotation.x = (ar.thumb ?? 0.4) * 0.8; if (ar.thumbSplay !== undefined) th.a.rotation.z = sx * ar.thumbSplay; }
      root.updateMatrixWorld(true); return LM; },
    poseHeadAt(o, target, feetRel) { let drop = o.drop || 0, err = 0;
      for (let it = 0; it < 5; it++) { LM.pose({ ...o, drop, legs: null }); const hc = N.Head.children[0].getWorldPosition(v3()); const dv = target.clone().sub(hc);
        o = { ...o, p: (o.p || v3()).clone().add(v3(dv.x, 0, dv.z)) }; drop += dv.y; err = dv.length(); if (err < 0.005) break; }
      const fw = feetRel ? { L: o.p.clone().add(feetRel.L), R: o.p.clone().add(feetRel.R) } : null; LM.pose({ ...o, drop, legs: fw }); o.drop = drop; return { err, drop, p: o.p, o }; },
    // a pose with every arm's atRel resolved to a world 'at' (so LM.mix can blend a walk arm with a reach / hold arm)
    bake(o) { LM.pose(o); const out = { ...o, arms: { ...(o.arms || {}) } }; for (const s of ['L', 'R']) { const a = out.arms[s]; if (!a) continue;
        const hq = N['Hand' + s].getWorldQuaternion(new THREE.Quaternion());
        out.arms[s] = { ...a, at: wpos(N['Hand' + s]), hand: { f: v3(0, -1, 0).applyQuaternion(hq), n: v3(0, 0, -1).applyQuaternion(hq) },
          fingers: N['F' + s].map(f => [f.a.rotation.x, f.b.rotation.x, f.c.rotation.x]), thumb: N['Thumb' + s].a.rotation.x, spread: a.spread || 0 };
        delete out.arms[s].atRel; delete out.arms[s].curl; delete out.arms[s].fingerK; } return out; },
    hand(s) { return wpos(N['Hand' + s]); }, tips(s) { return N['F' + s].map(f => wpos(f.tip)); },
    box() { root.updateMatrixWorld(true); return new THREE.Box3().setFromObject(root); },
  };

  LM.clampReach = clampReach;
  // ================================================================================================== WALK
  // Plants j = -1..n along the line (d_-1 = d_0 = 0: feet together; d_j = j L; d_n = d_(n-1): together again). During step j
  // (t in [t0 + jT, t0 + (j+1)T]) plant j is the STANCE foot (fixed), plant j-1's foot swings to plant j+1. Plant j belongs to foot
  // R for even j, L for odd j (the left foot swings first). The hips: a monotone Hermite through h_j = (d_(j-1) + d_j) / 2 (slope 0
  // at both ends = the start / stop ease); a small sway over the stance foot; the hip drop comes from the leg reach (LM.autoDrop).
  const walkCfg = o => ({ T: 1.6, L: 4.5, lift: 1.1, gauge: 0.8, sway: 0.22, steps: 6, t0: 0, ry: 0, swing: 0.2, ...o });
  const plantD = (c, j) => (j <= 0 ? 0 : j >= c.steps ? (c.steps - 1) * c.L : j * c.L);
  const hipAt = (c, u) => { const n = c.steps; if (u <= 0) return 0; if (u >= n) return plantD(c, n - 1);
    const h = j => (j < 0 ? 0 : j > n ? plantD(c, n - 1) : (plantD(c, j - 1) + plantD(c, j)) / 2);
    const j = Math.floor(u), f = u - j, h0 = h(j), h1 = h(j + 1);
    const m0 = j === 0 ? 0 : (h(j + 1) - h(j - 1)) / 2, m1 = j + 1 >= n ? 0 : (h(j + 2) - h(j)) / 2;
    const f2 = f * f, f3 = f2 * f; return (2 * f3 - 3 * f2 + 1) * h0 + (f3 - 2 * f2 + f) * m0 + (-2 * f3 + 3 * f2) * h1 + (f3 - f2) * m1; };
  LM.walkPlants = o => { const c = walkCfg(o), fwd = v3(0, 0, -1).applyAxisAngle(UP, c.ry), rt = v3(1, 0, 0).applyAxisAngle(UP, c.ry), out = [];
    for (let j = 1; j <= c.steps; j++) { const side = j % 2 === 0 ? 'R' : 'L'; out.push({ t: c.t0 + j * c.T, side, p: c.from.clone().addScaledVector(fwd, plantD(c, j)).addScaledVector(rt, (side === 'R' ? 1 : -1) * c.gauge) }); }
    return out; };
  LM.walkPose = (t, o, extra = {}) => { const c = walkCfg(o), fwd = v3(0, 0, -1).applyAxisAngle(UP, c.ry), rt = v3(1, 0, 0).applyAxisAngle(UP, c.ry);
    const u = (t - c.t0) / c.T, n = c.steps, sideOf = j => (((j % 2) + 2) % 2 === 0 ? 'R' : 'L');
    const footAt = (j, side) => c.from.clone().addScaledVector(fwd, plantD(c, j)).addScaledVector(rt, (side === 'R' ? 1 : -1) * c.gauge);
    const legs = {}; let sway = 0, ph = 0;
    if (u <= 0 || u >= n) { const j = u <= 0 ? 0 : n - 1; legs.R = footAt(j, 'R'); legs.L = footAt(j, 'L'); }
    else { const j = Math.floor(u), f = u - j, st = sideOf(j), sw = st === 'R' ? 'L' : 'R';
      legs[st] = footAt(j, st);
      const a = footAt(j - 1, sw), b = footAt(Math.min(j + 1, n), sw), e = f * f * f * (f * (f * 6 - 15) + 10);   // smootherstep
      const pfoot = a.clone().lerp(b, e); const dist = a.distanceTo(b); pfoot.y += (dist > 0.05 ? c.lift : 0) * Math.pow(Math.sin(Math.PI * f), 1.2);
      legs[sw] = pfoot; sway = (st === 'R' ? 1 : -1) * c.sway * Math.sin(Math.PI * f) * Math.min(1, u, n - u); ph = (st === 'R' ? 1 : -1) * Math.sin(Math.PI * f); }
    const hd = hipAt(c, u), p = c.from.clone().addScaledVector(fwd, hd).addScaledVector(rt, sway);
    // arms swing against the legs (forward with the opposite foot), hanging long, fingers relaxed
    const amp = c.swing * Math.min(1, Math.max(0, Math.min(u, n - u))), arm = (s) => { const k = (s === 'L' ? 1 : -1) * ph * amp, R = 16.4;
      return { atRel: v3((s === 'L' ? -1 : 1) * 1.1, -R * Math.cos(k), R * Math.sin(k)), pole: fwd.clone().negate().add(v3(0, -0.2, 0)), curl: [0.35, 0.45, 0.4], thumb: 0.5 }; };
    const P = { p, ry: c.ry, hip: 0.07, spine: 0.06, neck: 0.05, head: [0.12, 0], legs, arms: { L: arm('L'), R: arm('R') }, ...extra };
    return P; };

  // ================================================================================================== WINDOW REACH
  LM.reachPose = (o, u) => { const side = o.side || 'R', W = o.win, n = W.n.clone().setY(0).normalize(), depth = o.depth ?? 0.55, from = o.from ?? 1.8;
    const tgt = W.c.clone().addScaledVector(n, from * (1 - u) - depth * u);
    LM.pose(o.base); const sh = wpos(N['Shoulder' + side]);
    const wrist = tgt.clone().addScaledVector(n, 4.2).add(v3(0, 0.3, 0));
    const armOf = () => ({ at: wrist.clone(), pole: o.pole || v3(0, 1, 0).addScaledVector(n, 0.6), hand: { f: n.clone().negate().add(v3(0, -0.04, 0)).normalize(), n: v3(0, -1, 0) },
      fingers: [[0.05, 0.08, 0.1], [0.05, 0.08, 0.1], [0.9, 1.4, 1.6], [0.95, 1.45, 1.6]], spread: 0, thumb: 1.1 });
    let P; for (let it = 0; it < 5; it++) { P = { ...o.base, arms: { ...(o.base.arms || {}), [side]: armOf() } }; LM.pose(P); const tp = LM.tips(side); const mid = tp[0].clone().add(tp[1]).multiplyScalar(0.5); wrist.add(tgt.clone().sub(mid)); clampReach(side, wrist); }
    P = { ...o.base, arms: { ...(o.base.arms || {}), [side]: armOf() } }; LM.pose(P); LM.reachInfo = { sh, wrist, tgt, dist: sh.distanceTo(wrist) }; return P; };
  // the finger capsules past the wall plane: min margin to the opening edges (>= 0 = clear); o.win as in reachPose
  LM.openingMargin = (side, W) => { const n = W.n.clone().setY(0).normalize(), up = UP, ax = v3().crossVectors(up, n).normalize(); let worst = 9, who = '';
    for (const sgm of LM.fingerSegs(side)) for (let j = 0; j <= 8; j++) { const p = sgm.a.clone().lerp(sgm.b, j / 8), d = p.clone().sub(W.c);
      if (d.dot(n) > sgm.r) continue;   // still outside the wall plane
      const m = Math.min(W.w / 2 - Math.abs(d.dot(ax)) - sgm.r, W.h / 2 - Math.abs(d.y) - sgm.r); if (m < worst) { worst = m; who = sgm.name; } }
    return { m: worst, who }; };
  LM.lookAround = (t, t0, amp = 0.38) => { const w = sm(t0, t0 + 0.6, t), x = t - t0; return [0.04 * Math.sin(x * 1.3) * w, amp * w * Math.sin(x * 1.9) * Math.exp(-0.0 * x)]; };

  // ================================================================================================== HOLD (grab / carry / squeeze / release)
  // the hand frame for a hold: palm normal n (horizontal), fingers f horizontal with the THUMB ON TOP (L: f = up x n, R: f = n x up)
  // thumb 'down' (default): the index + middle ring is the LOWEST row, ring + little sit above it, held out straight behind the back
  // (nothing below the ring: a floor grab never touches the floor); 'up': the block-out's flight hold (thumb on top)
  const holdFrame = (side, n, th = 'down') => { const nn = n.clone().setY(0).normalize(); const up = (side === 'L') === (th !== 'down');
    const f = up ? v3().crossVectors(UP, nn) : v3().crossVectors(nn, UP); return { f: f.normalize(), n: nn }; };
  // the hold's finger curls for close 0..1 (proximal joint first: a over 0..0.6, b over 0.2..0.8, c over 0.4..1 -> the finger wraps
  // round the OUTSIDE) + squeeze. thumb 'down' = ONE hooked finger (the index, the lowest row) round the waist; the middle finger
  // half-cups behind the back, ring + little held out straight. 'up' = the block-out's two-finger flight hold.
  const curls = (close, squeeze, th = 'down') => { const c = Math.max(0, Math.min(1, close)), q = Math.max(0, Math.min(1, squeeze || 0));
    const a = CLOSED[0] * sm(0, 0.6, c) + 0.035 * q, b = CLOSED[1] * sm(0.2, 0.8, c) + 0.04 * q, cc = CLOSED[2] * sm(0.4, 1, c) + 0.035 * q, hook = [a, b, cc];
    if (th === 'down') return [hook, [0.3 * c + 0.08 * q + 0.05, 0.34 * c + 0.1 * q + 0.05, 0.3 * c + 0.08 * q + 0.04], [0.12 * c + 0.06, 0.14 * c + 0.06, 0.14 * c + 0.05], [0.14 * c + 0.06, 0.16 * c + 0.06, 0.16 * c + 0.05]];
    return [hook, hook, [0.14 * c + 0.06, 0.16 * c + 0.06, 0.16 * c + 0.05], [0.16 * c + 0.06, 0.2 * c + 0.06, 0.2 * c + 0.05]]; };
  // the torso-centre offset of the hold in the HAND's frame (measured once on a canonical closed hold: centre of the index + middle ring,
  // + ringY along the thumb (up), + gap outward): constant, so the body rides the hand exactly in every pose
  const OFF = {};
  const measureOff = (side, ringY, gap, th) => { LM.reset(); root.position.set(0, -500, 0); root.rotation.set(0, 0, 0); root.updateMatrixWorld(true);
    const { f, n } = holdFrame(side, v3(0, 0, 1), th);
    const P = { p: v3(0, -500, 0), arms: { [side]: { atRel: v3((side === 'L' ? -1 : 1) * 4, -8, 10), hand: { f, n }, fingers: curls(1, 0, th), thumb: 1.0 } } };
    LM.pose(P); const Wr = wpos(N['Hand' + side]);
    const ring = LM.loopCentre(side, th === 'down' ? 1 : 2), pc = Wr.clone().addScaledVector(f, 0.75), out = ring.clone().sub(pc); out.y = 0; out.normalize();
    const C = ring.clone().add(v3(0, ringY, 0)).addScaledVector(out, gap);    // ringY = how far the ring sits BELOW the torso centre
    const q = N['Hand' + side].getWorldQuaternion(new THREE.Quaternion()).invert(); LM.reset(); root.visible = false;
    return C.sub(Wr).applyQuaternion(q); };
  LM.loopCentre = (side, nf = 2) => { const ring = v3(); let k = 0; N['F' + side].slice(0, nf).forEach(fg => [fg.a, fg.b, fg.c].forEach(sg => { ring.add(sg.children[0].getWorldPosition(v3())); k++; })); return ring.multiplyScalar(1 / k); };
  LM.holdArm = (side, C, n, o = {}) => { const th = o.thumbDir || 'down', { f, n: nn } = holdFrame(side, n, th), ringY = o.ringY ?? 0.24, gap = o.gap ?? 0.06, key = side + ringY + '_' + gap + th;
    if (!OFF[key]) { const vis = root.visible; OFF[key] = measureOff(side, ringY, gap, th); root.visible = vis; }
    const x = v3().crossVectors(f.clone().negate(), nn.clone().negate()), Mq = new THREE.Quaternion().setFromRotationMatrix(new THREE.Matrix4().makeBasis(x, f.clone().negate(), nn.clone().negate()));
    const wrist = C.clone().sub(OFF[key].clone().applyQuaternion(Mq));
    const thumb = th === 'down' ? { thumb: 0.12, thumbSplay: 0.08 } : { thumb: 0.25 + 0.75 * sm(0.3, 1, o.close ?? 1) };
    return { at: wrist, pole: o.pole || v3(0, -1, 0).addScaledVector(nn, -0.4), hand: { f, n: nn }, fingers: curls(o.close ?? 1, o.squeeze || 0, th), ...thumb }; };
  LM.bodyRy = n => Math.atan2(-n.x, -n.z);
  LM.fallY = (t, t1, g = 9.8) => { const x = Math.max(0, t - t1); return 0.5 * g * x * x; };

  // ================================================================================================== ONE-FINGER TAP
  LM.tapArm = (side, target, nrm, t, tTouch, o = {}) => { const away = o.away ?? 0.7, d = away * sm(0, o.dur ?? 0.35, Math.abs(t - tTouch));
    const nn = nrm.clone().normalize(), tip = target.clone().addScaledVector(nn, d);
    const f = (o.f || nn.clone().negate()).clone().normalize(), palm = (o.palm || (Math.abs(f.y) > 0.8 ? v3(1, 0, 0) : v3(0, -1, 0))).clone();
    // QA gate r1 (fix list): o.others / o.spread: the three tight hooks [1.5, 1.6, 1.4] side by side read as a garden RAKE in a wide
    // lens (L33); act3 passes a half-curled, fanned claw there. Defaults unchanged (L12, L32 near the glass / the hat).
    const oc = o.others || [1.5, 1.6, 1.4];
    const arm = wr => ({ at: wr, pole: o.pole, hand: { f, n: palm }, fingers: [o.idx || [0.1, 0.16, 0.14], oc, oc, oc], spread: o.spread || 0, thumb: 1.2 });
    const wrist = tip.clone().addScaledVector(f, -5.4);
    for (let it = 0; it < 5; it++) { LM.pose({ ...o.base, arms: { ...(o.base.arms || {}), [side]: arm(wrist.clone()) } }); const tp = LM.tips(side)[0]; wrist.add(tip.clone().sub(tp)); clampReach(side, wrist); }
    return arm(wrist); };

  // ================================================================================================== MEASURES
  LM.fingerSegs = side => { const out = []; root.updateMatrixWorld(true);
    const add = (sg, name) => { const len = sg.userData.len, m = sg.children[0]; if (!m.geometry.boundingBox) m.geometry.computeBoundingBox(); const bb = m.geometry.boundingBox;
      const r = Math.max(bb.max.x - bb.min.x, bb.max.z - bb.min.z) / 2 * 0.92;   // the block's half width (bevelled corners: 0.92)
      out.push({ name, a: sg.localToWorld(v3(0, 0, 0)), b: sg.localToWorld(v3(0, -len, 0)), r }); };
    N['F' + side].forEach((fg, k) => { add(fg.a, `F${k + 1}a`); add(fg.b, `F${k + 1}b`); add(fg.c, `F${k + 1}c`); });
    add(N['Thumb' + side].a, 'Ta'); add(N['Thumb' + side].b, 'Tb');
    { const hd = N['Hand' + side]; out.push({ name: 'palm', a: hd.localToWorld(v3(0, -0.1, 0)), b: hd.localToWorld(v3(0, -1.4, 0)), r: 0.17 }); }
    return out; };
  const obbD = (p, B) => { const d = p.clone().sub(B.c); let q = 0, ins = -9; for (let k = 0; k < 3; k++) { const x = Math.abs(d.dot(B.ax[k])) - B.h[k]; if (x > 0) q += x * x; ins = Math.max(ins, x); } return q > 0 ? Math.sqrt(q) : ins; };
  LM.clearOBB = (side, B, o = {}) => { let best = 9, who = ''; for (const sgm of LM.fingerSegs(side)) { if (o.skipPalm && sgm.name === 'palm') continue;
      for (let j = 0; j <= 10; j++) { const p = sgm.a.clone().lerp(sgm.b, j / 10), dd = obbD(p, B) - sgm.r; if (dd < best) { best = dd; who = sgm.name + ' j' + j; } } }
    return { d: best, who }; };

  LM.reset(); root.visible = false;
  if (SET && opt.install !== false) { if (SET.LM22 && SET.LM22.root && SET.LM22.root !== root) SET.LM22.root.visible = false; SET.LM22 = LM; }
  return LM;
}
