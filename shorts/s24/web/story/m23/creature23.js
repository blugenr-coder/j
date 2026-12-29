// s23 "Never Look Back" - THE CREATURE RIGS on the modelled GLBs (web/story/m23/creature23.js)
//   assets/t23_parrot.glb  <- src/models/t23_parrot.py      assets/t23_worm.glb <- src/models/t23_worm.py
// Replaces the design block-outs (m23/parrot23.js, m23/worm23.js) keeping their pose API (a superset), so STAGING poses still
// read the same; adds the MOTIONS the script needs. EVERYTHING is a pure function of its arguments (acts pass word-keyed times,
// t0 = W(line, 'word')); nothing reads the clock, nothing is carried between frames. Every transition is a smoothstep >= 0.25 s.
//
//   import { creatures23 } from './m23/creature23.js';
//   const { PAR, WORM } = creatures23(E, T23)   builds both, hides T23.PAR / T23.WORM block-outs if given, sets SET.PAR23 / SET.WORM23
//
// ---------------------------------------------------------------------------------------------------------- THE PARROT (PAR)
//   PAR.root (Group 'Parrot23', userData.qaProp = true: its meshes vs people in the QA; set PAR.root.userData.qaHeldBy = id for the
//   one it carries), PAR.N (nodes). Rest = facing -z, its RIGHT side +x. Size: perched head top ~8.5 m, span ~25 m, length ~15 m.
//   PAR.pose(o)   o = {
//     p (world v3: the point between the feet on the ground / perch), ry, bodyY (pelvis height above p; default 2.0 perched),
//     lift (added to bodyY), pitch (0 = body upright; rest perched 0.32; level flight ~1.45; + = nose down), roll,
//     neck [pitch, yaw], head [pitch, yaw, roll] (+ pitch = looks down), beak 0..1 (open), eye { L, R } 0..1 (narrow),
//     wing 0..1 | wings { L, R } (0 folded on the flank .. 1 spread), flap (rad, + = up; the spread wing), flex (wingtip bend, + up),
//     sweep (forward sweep of the spread wing), tail { pitch (rad from the back: PI/2 = in line with the body, 1.25 hangs down-back
//     = perched), fan 0..1 }, legs { L|R: leg } }
//   leg = { at (world v3: the FOOT pivot; 2-bone IK, heel back), | pitch / bend / foot (FK: thigh swing forward, heel bend, ankle)
//           [default: perched IK, the feet planted under p], curl 0..1 (toes close), open 0..1 (toes lifted + splayed: talons ready),
//           grip { box (SET.partBox format {c, ax[3], h[3]}: the held torso), close 0..1 } (the toes wrap the OUTSIDE of the box,
//           proximal joints first, a measured clearance >= PAR.GRIP_CL; replaces curl), sole (world v3: the direction the sole faces;
//           with fwd: the toes' forward) }
//   PAR.reset()  parks it far below the world, visible
//   PAR.mix(A, B, w)   blend two pose objects (numbers / arrays / v3 / nested); PAR.ramp(t, t0, dur) smoothstep >= 0.25 s
//   --- motions (each RETURNS a pose object; mix them, then PAR.pose(it)) ---
//   PAR.perch(o)                         perched idle on its feet: o { p, ry, t (breath / tiny head bob), look: [pitch, yaw] }
//   PAR.tiltDown(t, t0, o)               (7) head tilts down at the street, one eye narrows (o.eye 'L' | 'R', at t0 + 0.6)
//   PAR.call(t, t0, dur, o)              (9, 21, 36) beak opens wide for the call (open over 0.3 s, a squawk flutter, closes)
//   PAR.flapCycle(t, f)                  { flap, flex } of a flapping wing (pure in t), f = beats per s (default 1.1)
//   PAR.dive(o, u)                       (0, 10, 23) dive from a perch to a strike point: o { from (perch p), to (strike point on the
//                                        ground), ry }, u 0..1: wings spread, body nose-down, talons forward + open on the last 30 %
//   PAR.strike(o, u)                     (0, 10, 13) the talons slam the cobbles at o.at (claw tips at the surface, u 0 hover .. 1
//                                        planted), then the wings beat up
//   PAR.carry(o)                         (0, 10, 13, 15, 34) climbing / flying away holding a person: o { p, ry, pitch, t, box, close }
//                                        -> both feet gripping the box (the held torso, world) from its two sides
//                                        o.avoid [boxes]: other boxes the toes must clear (the held person's Head / Legs)
//   PAR.heldBox(id, parts, pad)          the box to wrap: the person's Torso + both arms (default) in the torso frame
//   PAR.carryP(c, o)                     inverse of gripFrame: the root p that puts the held torso centre at c
//   PAR.hangPoint(k)                     where a hanging person's hands go under foot k (grip { box: hands box } closes round them)
//   PROVEN CARRY (test line 33, qa22 0 flags): the person falls back onto the street first, the parrot hops over and comes down with
//   its feet either side of his chest, toes close as it lifts, and he is carried lying face-up (lay -PI/2) under the belly; an upright
//   person's head ends between the thighs (QA overlap), so do not carry people upright.
//   PAR.gripFrame(o)                     where the held torso goes for a carry pose: { c (world torso centre), q (world orientation of
//                                        the torso: R6 front -z), ry }: place the person so its Torso centre = c (acts: E.S + offset)
//   PAR.land(o, u)                       (1) landing on the steeple: wings flare + fold, legs reach down, settles at u = 1
//   PAR.netThrash(t, o)                  (25) tangled on the cobbles, thrashing, one claw (o.side) pushing out toward o.target (world)
//                                        o { p, ry, t0 (the push), side 'R', target, fast 0.3 }
//   PAR.reachOpen(t, o)                  (29) the open claw reaching, not grabbing: toes spread, slow trembling reach toward o.target
//   PAR.burst(t, t0, o)                  (32) bursts up from under the net, Daniel hanging from the claw: returns { pose, hangC }
//   PAR.bread(t, o)                      (35) perched on a low roof, leaning down, beak open to take a loaf held at o.loaf (world)
//   PAR.walkPose(t, o)                   a waddle along a line with PLANTED feet (no sliding): o { from, ry, t0, steps, T 0.9, L 1.6 }
//   --- measures ---
//   PAR.beakTip(), PAR.headC(), PAR.foot(k), PAR.clawTips(k), PAR.toeSamples(k) [{ p, r, nm }], PAR.box(), PAR.gripClear(k, box)
//     (min distance of the toes of foot k to the box, < 0 = inside), PAR.wingClear() (min folded-wing feather vs body margin),
//     PAR.obbClear(B, k?) the QA's own measure: min SAT separation of every parrot mesh (or foot k) vs an OBB, < 0 = overlap.
//   Body / chest / neck / thighs / tail base are cut into tiles at load (splitMesh23) so each mesh box hugs the surface; all creature
//   meshes carry userData.qaNoSurf (never ground for the QA's foot checks).
//
// ---------------------------------------------------------------------------------------------------------- THE WORM (WORM)
//   see the WORM section below.
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
let GLB_P = null, GLB_W = null;
try { GLB_P = await new GLTFLoader().loadAsync(new URL('../../../assets/t23_parrot.glb', import.meta.url).href); } catch (e) { console.warn('creature23: no t23_parrot.glb', e); }
try { GLB_W = await new GLTFLoader().loadAsync(new URL('../../../assets/t23_worm.glb', import.meta.url).href); } catch (e) { console.warn('creature23: no t23_worm.glb', e); }

import { contact23 } from './contact23.js';
export const PARROT23G = { length: 15.0, height: 8.5, span: 25 };
const clamp01 = x => Math.max(0, Math.min(1, x));
const smt = (a, b, x) => { const u = clamp01((x - a) / (b - a)); return u * u * (3 - 2 * u); };

function mixPose(A, B, w) {
  if (w <= 0) return A; if (w >= 1) return B; const out = {};
  for (const k of new Set([...Object.keys(A || {}), ...Object.keys(B || {})])) { const a = A ? A[k] : undefined, b = B ? B[k] : undefined;
    if (a === undefined) { out[k] = b; continue; } if (b === undefined) { out[k] = a; continue; }
    if (typeof a === 'number' && typeof b === 'number') out[k] = a + (b - a) * w;
    else if (a && a.isVector3 && b && b.isVector3) out[k] = a.clone().lerp(b, w);
    else if (Array.isArray(a) && Array.isArray(b)) out[k] = a.map((x, i) => (typeof x === 'number' && typeof b[i] === 'number' ? x + (b[i] - x) * w : (w < 0.5 ? x : b[i])));
    else if (a && b && typeof a === 'object' && typeof b === 'object' && !a.isVector3 && !a.c) out[k] = mixPose(a, b, w);
    else out[k] = w < 0.5 ? a : b; }
  return out;
}

// ============================================================================================================== PARROT
export function parrot23GLB(E, opt = {}) {
  const { THREE, v3, world, SET } = E; const PI = Math.PI;
  if (!GLB_P) throw new Error('creature23: assets/t23_parrot.glb missing (python3 src/models/t23_parrot.py)');
  const root = GLB_P.scene.clone(true); root.name = opt.name || 'Parrot23'; world.add(root);
  // big rounded meshes are cut into tiles (same surface, same material) so every mesh's box hugs the body: the QA measures
  // people against each mesh's OBB, and one box round a whole torso would report contact in thin air beside the belly
  { const big = []; root.traverse(n => { if (n.isMesh && /^(Body_m|Chest_m|Leg[LR]_m|TailBase_m|Neck_m)$/.test(n.name)) big.push(n); });
    for (const m of big) splitMesh23(THREE, m, m.name.startsWith('Leg') ? [1, 2, 1] : [2, 5, 3]); }
  const byName = {}; root.traverse(n => { byName[n.name] = n; if (n.isMesh) { n.castShadow = true; n.receiveShadow = true; n.userData.qaNoSurf = true; if (n.material) { n.material.envMapIntensity = 0.5; } } });   // a creature is never ground to stand on
  const J = nm => { const j = byName[nm]; if (!j) throw new Error('creature23: parrot node ' + nm + ' missing'); return j; };
  const N = { root, Body: J('Body'), Neck: J('Neck'), Head: J('Head'), BeakU: J('BeakU'), Jaw: J('Jaw'), Tail: J('Tail') };
  const REST = new Map(); root.traverse(n => REST.set(n, [n.position.clone(), n.quaternion.clone(), n.scale.clone()]));
  const rp = n => REST.get(n)[0], rq = n => REST.get(n)[1];
  const SIDES = { L: -1, R: 1 };
  const W = {}, LG = {};
  for (const S of ['L', 'R']) {
    const w = { wing: J('Wing' + S), arm: J('Arm' + S), fore: J('Fore' + S), hand: J('Hand' + S), fe: [] };
    for (const [bn, bone] of [['a', w.arm], ['f', w.fore], ['h', w.hand]]) for (const c of bone.children) if (/^F[LR]_/.test(c.name) && !c.isMesh) w.fe.push({ n: c, bone: bn, row: c.userData.row, k: c.userData.k, rest: c.userData.rest });
    W[S] = w; N['Wing' + S] = w;
    const toes = {}; for (const n of ['1', '2', '3', '4']) toes[n] = { a: J(`Toe${S}${n}`), b: J(`Toe${S}${n}b`), c: J(`Claw${S}${n}`) };
    LG[S] = { leg: J('Leg' + S), tar: J('Tarsus' + S), foot: J('Foot' + S), toes }; N['Leg' + S] = LG[S];
  }
  N.lids = { L: J('LidL'), R: J('LidR') };
  N.tailF = [0, 1, 2, 3, 4, 5].map(i => J('TailF' + i)); N.tailC = [0, 1, 2, 3, 4].map(i => J('TailC' + i));
  root.userData.qaProp = true;
  const THIGH = LG.R.leg.userData.len || 1.25, TARS = LG.R.tar.userData.len || 0.8;
  const X = v3(1, 0, 0), Y = v3(0, 1, 0), Z = v3(0, 0, 1);
  const Q = (ax, a) => new THREE.Quaternion().setFromAxisAngle(ax, a);
  const mq = q => new THREE.Quaternion(q.x, -q.y, -q.z, q.w);          // mirror a rotation across the x = 0 plane
  const lerp = (a, b, u) => a + (b - a) * u;
  const D = PI / 180;
  // folded-wing layout (right wing, in-plane angles about the wing normal; 0 = span, + toward the leading edge)
  const FOLD = { arm: -110 * D, fore: 170 * D, hand: -172 * D, dzF: 0.22, dzH: -0.34, out: 0.12, cant: 0.05, roll: 0.97 * PI / 2,
    target: { t: -101 * D, s: -103 * D, g: -101 * D, p: -98 * D, l: -100 * D, q: -100 * D } };
  const ABSF = { a: FOLD.arm, f: FOLD.arm + FOLD.fore, h: FOLD.arm + FOLD.fore + FOLD.hand };
  const qp = new THREE.Quaternion();
  const worldQ = n => { n.updateMatrixWorld(true); return n.getWorldQuaternion(new THREE.Quaternion()); };
  const wpos = n => { n.updateMatrixWorld(true); return n.getWorldPosition(v3()); };
  const setWorldQ = (n, wq) => { n.parent.updateMatrixWorld(true); n.parent.getWorldQuaternion(qp); n.quaternion.copy(qp.invert().multiply(wq)); n.updateMatrixWorld(true); };
  // aim a joint so its local -y points along dirW; zRef (world) fixes the twist (its local +z toward zRef)
  const aimJ = (j, dirW, zRef) => { const y = dirW.clone().normalize().negate(); let z = zRef.clone().sub(y.clone().multiplyScalar(zRef.dot(y)));
    if (z.lengthSq() < 1e-8) z = v3(0, 0, 1).sub(y.clone().multiplyScalar(y.z)); z.normalize(); const x = v3().crossVectors(y, z);
    setWorldQ(j, new THREE.Quaternion().setFromRotationMatrix(new THREE.Matrix4().makeBasis(x, y, z))); };

  // ------------------------------------------------------------------ toe geometry probes (capsules along each segment)
  const segPts = (n, L, r0, r1, k = 4) => { const out = []; for (let j = 0; j <= k; j++) out.push({ p: n.localToWorld(v3(0, 0, -L * j / k)), r: lerp(r0, r1, j / k) }); return out; };
  const clawPts = c => { const out = [], Rc = 0.44, r0 = c.userData.r || 0.12; for (let j = 0; j <= 5; j++) { const a = 1.45 * j / 5; out.push({ p: c.localToWorld(v3(0, -Rc * (1 - Math.cos(a)) + 0.02, -Rc * Math.sin(a) + 0.04)), r: r0 * Math.pow(1 - j / 5, 0.8) + 0.008 }); } return out; };
  const toePts = (T, from = 0) => { const a = T.a.userData, b = T.b.userData; const L = [];
    if (from <= 0) L.push(...segPts(T.a, a.len, a.r * 1.1, a.r * 0.95));
    if (from <= 1) L.push(...segPts(T.b, b.len, b.r, b.r * 0.85));
    L.push(...clawPts(T.c)); return L; };
  const boxDist = (p, B) => { const d = p.clone().sub(B.c); let o = 0, inside = -Infinity;
    for (let i = 0; i < 3; i++) { const e = Math.abs(d.dot(B.ax[i])) - B.h[i]; if (e > 0) o += e * e; inside = Math.max(inside, e); }
    return o > 0 ? Math.sqrt(o) : inside; };
  const ptsClear = (pts, B) => { let m = Infinity; for (const s of pts) m = Math.min(m, boxDist(s.p, B) - s.r); return m; };
  const GRIP_CL = 0.035;
  // mesh OBB (geometry box through matrixWorld) + SAT separation (>0 apart, <0 = penetration depth): the SAME measure the QA uses
  const meshObb = m => { m.updateMatrixWorld(true); const g = m.geometry; if (!g.boundingBox) g.computeBoundingBox(); const bb = g.boundingBox, e = m.matrixWorld.elements;
    const ax = [0, 1, 2].map(i => v3(e[i * 4], e[i * 4 + 1], e[i * 4 + 2])), sc = ax.map(a => a.length()); ax.forEach(a => a.normalize());
    return { c: bb.getCenter(v3()).applyMatrix4(m.matrixWorld), ax, h: [0, 1, 2].map(i => (bb.max.getComponent(i) - bb.min.getComponent(i)) / 2 * sc[i]) }; };
  const satSep = (A, B) => { const axes = [...A.ax, ...B.ax]; for (const a of A.ax) for (const b of B.ax) { const c = v3().crossVectors(a, b); if (c.lengthSq() > 1e-6) axes.push(c.normalize()); }
    const d = B.c.clone().sub(A.c); let best = -Infinity;
    for (const L of axes) { const ra = A.h[0] * Math.abs(A.ax[0].dot(L)) + A.h[1] * Math.abs(A.ax[1].dot(L)) + A.h[2] * Math.abs(A.ax[2].dot(L));
      const rb = B.h[0] * Math.abs(B.ax[0].dot(L)) + B.h[1] * Math.abs(B.ax[1].dot(L)) + B.h[2] * Math.abs(B.ax[2].dot(L)); best = Math.max(best, Math.abs(d.dot(L)) - ra - rb); }
    return best; };
  const meshesOf = n => { const out = []; n.traverse(c => { if (c.isMesh) out.push(c); }); return out; };

  const P = { root, N, GLB: GLB_P, GRIP_CL, sm: smt, mix: mixPose,
    ramp: (t, t0, dur = 0.25) => smt(t0, t0 + Math.max(0.25, dur), t),
    reset() { for (const [n, [p, q, s]] of REST) { n.position.copy(p); n.quaternion.copy(q); n.scale.copy(s); } root.position.set(0, -500, 0); root.visible = true; root.updateMatrixWorld(true); },
    pose(o = {}) {
      for (const [n, [p, q, s]] of REST) { n.position.copy(p); n.quaternion.copy(q); n.scale.copy(s); }
      if (o.p) root.position.copy(o.p); root.rotation.set(0, o.ry ?? 0, 0); root.scale.setScalar(o.scale ?? 1);
      const body = N.Body; body.position.set(0, (o.bodyY ?? 2.0) + (o.lift ?? 0), o.bodyZ ?? 0);
      body.quaternion.setFromEuler(new THREE.Euler(-(o.pitch ?? 0.32), 0, o.roll ?? 0, 'YXZ'));
      const nk = o.neck || [0, 0]; N.Neck.quaternion.copy(rq(N.Neck)).multiply(new THREE.Quaternion().setFromEuler(new THREE.Euler(-(nk[0] ?? 0), nk[1] ?? 0, 0, 'YXZ')));
      const hd = o.head || [0, 0, 0]; N.Head.quaternion.copy(rq(N.Head)).multiply(new THREE.Quaternion().setFromEuler(new THREE.Euler(-(hd[0] ?? 0), hd[1] ?? 0, hd[2] ?? 0, 'YXZ')));
      const bk = clamp01(o.beak ?? 0); N.BeakU.quaternion.copy(Q(X, 0.2 * bk)); N.Jaw.quaternion.copy(Q(X, -0.78 * bk));
      const ey = o.eye || {}; for (const k of ['L', 'R']) { const e = clamp01(ey[k] ?? 0); N.lids[k].quaternion.copy(Q(Z, (k === 'L' ? 1 : -1) * 1.5 * e)); }   // the lid shell swings down over the eye (0.5 = half shut)
      // ---- wings
      const ws = o.wings || { L: o.wing ?? 0, R: o.wing ?? 0 };
      for (const S of ['L', 'R']) {
        const w = W[S], s = clamp01(ws[S] ?? 0), f = 1 - s, sx = SIDES[S];
        const roll = lerp(FOLD.roll, 0, s) - (o.flap ?? 0) * s, sw = (o.sweep ?? 0) * s;
        const qW = Q(Z, FOLD.cant * f).multiply(Q(Y, roll));
        const qA = Q(Z, lerp(FOLD.arm, sw, s)), qF = Q(Z, lerp(FOLD.fore, -0.3 * sw + 0.04, s)), qH = Q(Z, lerp(FOLD.hand, -0.06, s)).multiply(Q(Y, -(o.flex ?? 0) * s));
        const set = (n, q) => n.quaternion.copy(S === 'R' ? q : mq(q));
        set(w.wing, qW); set(w.arm, qA); set(w.fore, qF); set(w.hand, qH);
        w.wing.position.copy(rp(w.wing)).add(v3(sx * FOLD.out * f, 0, 0));
        w.fore.position.copy(rp(w.fore)).add(v3(0, 0, FOLD.dzF * f));
        w.hand.position.copy(rp(w.hand)).add(v3(0, 0, FOLD.dzH * f));
        for (const fe of w.fe) { const tgt = FOLD.target[fe.row] + 0.012 * fe.k * (fe.row === 'p' ? -1 : 1);
          const dlt = (tgt - ABSF[fe.bone] - fe.rest) * f; set(fe.n, Q(Z, dlt));
          if (fe.row === 'l' || fe.row === 'q') fe.n.scale.setScalar(lerp(0.06, 1, s)); }
      }
      // ---- tail
      const tl = o.tail || {}; N.Tail.quaternion.copy(Q(X, (tl.pitch ?? 1.25) - PI / 2));
      const fan = tl.fan ?? 0.25; N.tailF.forEach(n => n.quaternion.copy(Q(Z, -(n.userData.o || 0) * 0.07 * fan)));
      root.updateMatrixWorld(true);
      // ---- legs (after the body is placed: IK targets are world points)
      const lg = o.legs || {};
      for (const S of ['L', 'R']) P._leg(S, lg[S] || {}, o);
      root.updateMatrixWorld(true);
      // REVIEW 0 STREET GUARD: a spread wing over a town street (span ~27 m, the street is ~19 m between the roof eaves) must not cut
      // into a roof: three points along each spread wing (shoulder -> tip at 0.5 / 0.75 / 1) are tested against the roof under them
      // (SET.streetRoof23, world part: a continuous roof line of the street houses + the bakery); if one is below roof + 0.5 m the wings are raised (flap + 0.12 a
      // the smallest raise found by bisection to 0.01 rad, so it changes continuously frame to frame). o.streetSafe =
      // false turns it off. P.lastGuard = the flap added (0 = nothing needed).
      // REVIEW 0 GROUND GUARD: no claw / toe under the street (the strike's planted claws were 0.5 m into the cobbles, the netted
      // parrot's free foot 1.7 m): within 14 m of the street the lowest claw / toe vertex is measured and, if it is under the street
      // (SET.gh23), the whole bird + its IK foot targets are lifted by that much (continuous in the pose). o.groundSafe = false: off.
      if (!o._gg) P.lastLift = 0;
      if (o.groundSafe !== false && SET.gh23 && SET.tn && !o._gg) { const T0 = SET.tn(0, 0, 0), gy = T0.y + (o.floorY != null ? o.floorY : SET.gh23(root.position.z - T0.z));   // o.floorY: another floor (the nest lining, a roof)
        if (o.floorY != null || root.position.y - gy < 14) { const d = gy + 0.012 - P._clawLow();
          if (d > 0.003) { const sh = v3(0, d, 0), legs = {}; for (const S of ['L', 'R']) { const q = (o.legs || {})[S]; legs[S] = q && q.at ? { ...q, at: q.at.clone().add(sh) } : q; }
            P.pose({ ...o, p: (o.p || root.position).clone().add(sh), legs, _gg: 1 }); P.lastLift = d; return o; } } }
      P.lastGuard = 0;
      if (o.streetSafe !== false && SET.streetRoof23 && SET.tn && !o._g && P._wingHits(o)) {   // the smallest raise that clears (bisection to 0.01 rad: continuous)
        const test = a => { P.pose({ ...o, flap: (o.flap ?? 0) + a, _g: 1 }); return !P._wingHits(o); };
        let lo = 0, hi = 1.3; if (test(hi)) { for (let it = 0; it < 7; it++) { const m = (lo + hi) / 2; if (test(m)) hi = m; else lo = m; } }
        P.pose({ ...o, flap: (o.flap ?? 0) + hi, _g: 1 }); P.lastGuard = hi; }
      return o;
    },
    _clawLow() { let lo = Infinity; const pv = v3();
      for (const S of ['L', 'R']) for (const k of ['1', '2', '3', '4']) for (const nd of [LG[S].toes[k].c, LG[S].toes[k].b]) nd.traverse(n => { if (!n.isMesh || !n.geometry.attributes.position) return; const pa = n.geometry.attributes.position;
        for (let i = 0; i < pa.count; i += 2) { pv.fromBufferAttribute(pa, i).applyMatrix4(n.matrixWorld); if (pv.y < lo) lo = pv.y; } });
      return lo; },
    _wingHits(o) { const T0 = SET.tn(0, 0, 0); let hit = false; const ws = o.wings || { L: o.wing ?? 0, R: o.wing ?? 0 };
      for (const S of ['L', 'R']) { const w = W[S]; if (!TIP[S]) continue; /* (round 2: no spread threshold, a folded wing is never out over the roofs anyway: no jump) */ const sh = wpos(w.wing), tip = w.hand.localToWorld(TIP[S].clone());
        for (const f of [0.5, 0.75, 1]) { const q = sh.clone().lerp(tip, f), lx = q.x - T0.x, lz = q.z - T0.z; if (Math.abs(lx) < 6.6) continue;
          const ry = SET.streetRoof23(lx, lz); if (q.y - T0.y < ry + 0.5) { hit = true; break; } }
        if (hit) break; }
      return hit; },
    _leg(S, q, o) {
      const L = LG[S], sx = SIDES[S], rootQ = worldQ(root), bodyQ = worldQ(N.Body), back = v3(0, 0, 1).applyQuaternion(rootQ);
      let at = q.at ? q.at.clone() : null;
      const fk = q.pitch !== undefined || q.bend !== undefined;
      if (!at && !fk) at = root.localToWorld(v3(sx * 0.74, 0.31, 0.05));            // perched: the feet planted under p
      const place = at => {
        if (at) {   // 2-bone IK hip -> heel -> foot pivot, the heel points BACK
          const H = wpos(L.leg), Dv = at.clone().sub(H), d = Math.min(Dv.length(), (THIGH + TARS) * 0.995), dn = Dv.clone().normalize();
          const x = (THIGH * THIGH - TARS * TARS + d * d) / (2 * d), h = Math.sqrt(Math.max(0, THIGH * THIGH - x * x));
          const pole = (q.pole || back.clone().add(v3(sx * (q.out ?? 0.15), 0, 0).applyQuaternion(rootQ))).clone(); pole.sub(dn.clone().multiplyScalar(pole.dot(dn))).normalize();
          const K = H.clone().addScaledVector(dn, x).addScaledVector(pole, h), F = H.clone().addScaledVector(dn, d);
          aimJ(L.leg, K.clone().sub(H), back); aimJ(L.tar, F.clone().sub(K), back);
        } else {
          L.leg.quaternion.copy(Q(X, q.pitch ?? 0.3)).multiply(Q(Z, sx * (q.out ?? 0)));
          L.tar.quaternion.copy(Q(X, -(q.bend ?? 0)));
        }
        // foot orientation: level + facing the root's forward (perched), or the sole toward q.sole (grip), or FK relative
        let fq;
        if (q.sole) { const yv = q.sole.clone().normalize().negate(); let zv = (q.fwd ? q.fwd.clone().negate() : back.clone()); zv.sub(yv.clone().multiplyScalar(zv.dot(yv))).normalize(); const xv = v3().crossVectors(yv, zv);
          fq = new THREE.Quaternion().setFromRotationMatrix(new THREE.Matrix4().makeBasis(xv, yv, zv)); }
        else if (at && !q.footRel) fq = rootQ.clone().multiply(Q(X, q.foot ?? 0));
        if (fq) setWorldQ(L.foot, fq); else L.foot.quaternion.copy(Q(X, (q.foot ?? 0)));
        L.leg.updateMatrixWorld(true); };
      const sp0 = at && q.grip && q.grip.out && q.grip.spread ? q.grip.spread : 0, AT = dd => at.clone().addScaledVector(q.grip.out, sp0 + dd);   // (fix23: grip.spread m out along grip.out: the act's landing spread)
      place(sp0 ? AT(0) : at);
      // (fix23, LIVE OBSTACLES: grip.live = the held person's id. Mid-blend (going limp) his REAL arms are not where the solved hold box
      //  put them: the thigh / tarsus / foot swept 2-8 cm into his arm (L0 2.83, L2 9.80, L34 114.17, clashWorld tol 0). The foot target
      //  slides OUT along grip.out by the least distance (bisection: continuous frame to frame) until leg + tarsus + foot clear his
      //  live part boxes; at the full hold nothing overlaps, so nothing moves.)
      const lb = q.grip && q.grip.live ? P._liveBoxes(q.grip.live) : null;
      const c = clamp01(q.curl ?? 0), op = clamp01(q.open ?? 0);
      const splay = { '1': 0.22, '2': 0.28, '3': -0.28, '4': -0.22 };
      const toes = () => {
        for (const n of ['1', '2', '3', '4']) { const T = L.toes[n];
          T.a.quaternion.copy(rq(T.a)).multiply(Q(Y, sx * splay[n] * op)).multiply(Q(X, -lerp(0.0, 0.9, c) + 0.55 * op));
          T.b.quaternion.copy(Q(X, -lerp(0.05, 1.0, c) + 0.2 * op)); T.c.quaternion.copy(Q(X, -lerp(0.05, 0.5, c) + 0.15 * op)); }
        if (q.grip && q.grip.box) P._wrap(S, q.grip.box, clamp01(q.grip.close ?? 1), op, lb ? [...(q.grip.avoid || []), ...lb] : q.grip.avoid); };
      P.lastPush = P.lastPush || {}; P.lastPush[S] = 0;
      if (lb && at && q.grip.out) {
        const hit = ms => { for (const m of ms) { const O = meshObb(m); for (const bx of lb) if (satSep(O, bx) < 0.012) return true; } return false; };
        const least = (ok, lo, hi) => { if (!ok(hi)) return null; for (let it = 0; it < 12; it++) { const m = (lo + hi) / 2; if (ok(m)) hi = m; else lo = m; } return hi; };
        // stage 1 (cheap): leg + tarsus + foot clear; stage 2: + the wrapped toes (an OPEN toe cannot always open back far enough to
        // clear an arm swinging into it: the whole foot steps out instead)
        let d = 0; if (hit(P._legMs(S))) { d = least(dd => { place(AT(dd)); return !hit(P._legMs(S)); }, 0, 0.6) ?? 0; place(AT(d)); }
        toes();
        if (hit(P._toeMs(S))) { const all = [...P._legMs(S), ...P._toeMs(S)];
          const d2 = least(dd => { place(AT(dd)); toes(); return !hit(all); }, d, d + 0.6);
          place(AT(d2 ?? d)); toes(); d = d2 ?? d; }   // (nothing clear within 0.6 m: left as stage 1 solved it)
        P.lastPush[S] = d;
      } else toes();
    },
    // (fix23) the held person's live part boxes (torso, arms, head) at pose time, and leg S's own meshes without its toes
    _liveBoxes(id) { if (!SET.partBox || !E.CH || !E.CH[id]) return null; return ['Torso', 'ArmL', 'ArmR', 'Head'].map(k => SET.partBox(id, k)); },
    _toeMs(S) { const L = LG[S]; if (!L._tms) { L._tms = []; for (const n of ['1', '2', '3', '4']) L._tms.push(...meshesOf(L.toes[n].a)); } return L._tms; },
    _legMs(S) { const L = LG[S]; if (!L._ms) { const toeN = new Set(); for (const n of ['1', '2', '3', '4']) L.toes[n].a.traverse(c => toeN.add(c)); L._ms = meshesOf(L.leg).filter(m => !toeN.has(m)); } return L._ms; },
    // the toes wrap the OUTSIDE of box B: each joint (proximal first) closes as far as the rest of the toe stays >= GRIP_CL away
    _wrap(S, B, close, op = 0, avoid = null) {
      const L = LG[S], sx = SIDES[S]; L.foot.updateMatrixWorld(true);
      const lim = { a: [-0.2, -1.3], b: [-0.1, -1.5], c: [-0.05, -1.1] };
      const boxes = [B, ...(avoid || [])];
      for (const n of ['1', '2', '3', '4']) { const T = L.toes[n], base = rq(T.a).clone();
        const own = [T.a.children.filter(c => c.isMesh), T.b.children.filter(c => c.isMesh), meshesOf(T.c)];
        const set = (j, ang) => { if (j === 'a') T.a.quaternion.copy(base).multiply(Q(X, ang)); else (j === 'b' ? T.b : T.c).quaternion.copy(Q(X, ang)); T.a.updateMatrixWorld(true); };
        const open = { a: 0.35 * op - 0.05, b: 0.0, c: 0.0 };
        for (const j of ['a', 'b', 'c']) set(j, open[j]);
        for (const [j, from] of [['a', 0], ['b', 1], ['c', 2]]) {
          let lo = open[j], hi = lim[j][1];     // lo is free (clear), hi = fully closed
          const ok = ang => { set(j, ang); if (ptsClear(toePts(T, from), B) < GRIP_CL) return false;
            for (let q = from; q < 3; q++) for (const m of own[q]) { const O = meshObb(m); for (const bx of boxes) if (satSep(O, bx) < 0.01) return false; } return true; };
          if (!ok(lo)) { let a = lo, found = false, q = 1; for (; q <= 8 && !found; q++) { a = lo + 0.12 * q; if (ok(a)) found = true; }   // open further (back) until clear
            if (found) { let l2 = a - 0.12, h2 = a; for (let it = 0; it < 8; it++) { const m = (l2 + h2) / 2; if (ok(m)) h2 = m; else l2 = m; } a = h2; }   // (fix23: bisected inside the 0.12 step: the opening follows a moving arm continuously)
            set(j, found ? a : lo); continue; }
          if (ok(hi)) { set(j, lerp(open[j], hi, close)); continue; }
          for (let it = 0; it < 14; it++) { const m = (lo + hi) / 2; if (ok(m)) lo = m; else hi = m; }
          set(j, lerp(open[j], lo, close)); }
      }
    },
    // ------------------------------------------------------------------ measures
    beakTip() { return N.BeakU.localToWorld(v3(0, 0.62 - 1.13, -1.28 - 0.96 + 1.28).add(v3(0, 0, 0))); },
    headC() { return N.Head.localToWorld(v3(0, 0.9, -0.2)); },
    foot(k) { return wpos(LG[k].foot); },
    clawTips(k) { return ['1', '2', '3', '4'].map(n => { const c = LG[k].toes[n].c, Rc = 0.44; return c.localToWorld(v3(0, -Rc * (1 - Math.cos(1.45)) + 0.02, -Rc * Math.sin(1.45) + 0.04)); }); },
    toeSamples(k) { root.updateMatrixWorld(true); const out = []; for (const n of ['1', '2', '3', '4']) for (const s of toePts(LG[k].toes[n])) out.push({ ...s, nm: 'Toe' + n }); return out; },
    gripClear(k, B) { return ptsClear(P.toeSamples(k), B); },
    // the QA's own measure: min SAT separation of every mesh of this rig (or of foot k) vs an OBB {c, ax, h}
    obbClear(B, k = null) { let m = Infinity, at = ''; for (const ms of meshesOf(k ? LG[k].foot : root)) { const d = satSep(meshObb(ms), B); if (d < m) { m = d; at = ms.name; } } return { m: +m.toFixed(3), at }; },
    box() { return new THREE.Box3().setFromObject(root); },
    // folded-wing check: every feather / flesh vertex of a wing, in Body space, vs the torso's superellipse (+ a margin): min margin
    wingClear() { const Bd = N.Body, inv = new THREE.Matrix4(); Bd.updateMatrixWorld(true); inv.copy(Bd.matrixWorld).invert(); let m = Infinity, at = '';
      const TOR = [[-1.15, 0.72, 0.78, 0.38], [-0.75, 1.0, 1.08, 0.24], [-0.2, 1.2, 1.36, 0.08], [0.6, 1.28, 1.52, -0.08], [1.6, 1.32, 1.66, -0.2], [2.5, 1.3, 1.6, -0.24], [3.2, 1.2, 1.38, -0.16], [3.75, 1.0, 1.12, -0.06], [4.05, 0.86, 0.95, -0.02]];
      const prof = y => { if (y <= TOR[0][0] || y >= TOR[TOR.length - 1][0]) return null; for (let i = 0; i < TOR.length - 1; i++) { const a = TOR[i], b = TOR[i + 1]; if (y <= b[0]) { let u = (y - a[0]) / (b[0] - a[0]); u = 0.5 - 0.5 * Math.cos(PI * u); return [lerp(a[1], b[1], u) * 1.02, lerp(a[2], b[2], u) * 1.02, lerp(a[3], b[3], u)]; } } return null; };
      const p = v3();
      for (const S of ['L', 'R']) W[S].wing.traverse(n => { if (!n.isMesh || /^(Arm)/.test(n.name)) return; const g = n.geometry.attributes.position; n.updateMatrixWorld(true);
        for (let i = 0; i < g.count; i += 3) { p.fromBufferAttribute(g, i).applyMatrix4(n.matrixWorld).applyMatrix4(inv); const pr = prof(p.y); if (!pr) continue;
          const [hw, dh, cz] = pr, zr = Math.min(0.999, Math.abs((p.z - cz) / dh)); if (Math.abs(p.z - cz) > dh) continue; const xs = hw * Math.pow(1 - Math.pow(zr, 2.6), 1 / 2.6);
          const mg = Math.abs(p.x) - xs; if (mg < m) { m = mg; at = n.name; } } });
      return { m: +m.toFixed(3), at }; },
  };

  // ------------------------------------------------------------------ MOTIONS (pure; return pose objects)
  const flapCycle = (t, f = 1.1, amp = 1) => { const ph = 2 * PI * f * t; return { flap: amp * (0.15 + 0.62 * Math.sin(ph)), flex: amp * 0.35 * Math.sin(ph - 0.9) }; };
  P.flapCycle = flapCycle;
  P.perch = (o = {}) => { const t = o.t ?? 0, lk = o.look || [0.15, 0];
    return { p: o.p, ry: o.ry ?? 0, floorY: o.floorY, pitch: (o.pitch ?? 0.32) + 0.012 * Math.sin(t * 1.7), wing: 0, neck: [0.05 + 0.02 * Math.sin(t * 1.3 + 1), 0], head: [lk[0] + 0.03 * Math.sin(t * 2.1), lk[1] + 0.05 * Math.sin(t * 0.7), 0], tail: o.tail || { pitch: 1.22, fan: 0.2 } }; };   // (REVIEW 0: o.tail, e.g. { pitch: 0.85 } in the nest: the hanging tail went 3.5 m down through the lining floor)
  P.tiltDown = (t, t0, o = {}) => { const u = smt(t0, t0 + 0.9, t), e = smt(t0 + 0.6, t0 + 1.1, t); const base = P.perch({ ...o, t });
    return { ...base, neck: [0.35 * u + 0.05, 0.1 * u], head: [0.15 + 0.5 * u, 0.25 * u, -0.12 * u], eye: { [o.eye || 'R']: 0.6 * e } }; };
  P.call = (t, t0, dur = 1.0, o = {}) => { const a = smt(t0, t0 + 0.3, t) * (1 - smt(t0 + dur - 0.3, t0 + dur, t)); const fl = 0.12 * Math.sin((t - t0) * 22) * a;
    const base = o.base || P.perch({ ...o, t }); return { ...base, beak: clamp01(0.92 * a + fl), neck: [(base.neck?.[0] ?? 0) - 0.15 * a, base.neck?.[1] ?? 0], head: [(base.head?.[0] ?? 0) - 0.25 * a, base.head?.[1] ?? 0, base.head?.[2] ?? 0] }; };
  // the dive: an ease-in fall along a curve from the perch to the strike point, body nose-down, wings half-tucked then flared
  P.dive = (o, u) => { const from = o.from, to = o.to, k = smt(0, 1, u), e = u * u * (3 - 2 * u);
    const p = from.clone().lerp(to, e); p.y += Math.sin(PI * u) * (o.arc ?? 2.0) - 0 ; const flare = smt(0.72, 1.0, u);
    const ry = o.ry ?? Math.atan2(-(to.x - from.x), -(to.z - from.z));
    return { p, ry, bodyY: lerp(2.6, 3.2, flare), pitch: lerp(1.65, 0.75, flare), wing: lerp(0.75, 1, flare), flap: lerp(0.45, 0.85, flare), flex: lerp(0.3, -0.2, flare), sweep: lerp(-0.25, 0.25, flare),
      neck: [lerp(-0.6, -0.25, flare), 0], head: [lerp(-0.2, 0.55, flare), 0, 0], beak: 0.35 * flare, tail: { pitch: lerp(1.55, 1.0, flare), fan: lerp(0.2, 0.9, flare) },
      legs: { L: { pitch: lerp(-1.0, 1.25, flare), bend: lerp(1.6, 0.25, flare), foot: lerp(0.6, -0.3, flare), open: flare, curl: 0 }, R: { pitch: lerp(-1.0, 1.25, flare), bend: lerp(1.6, 0.25, flare), foot: lerp(0.6, -0.3, flare), open: flare, curl: 0 } } }; };
  // the strike: talons forward then planted ON o.at (the claw tips at the surface), wings beating, body flared back
  P.strike = (o, u) => { const at = o.at.clone(), ry = o.ry ?? 0, k = smt(0, 1, u), fc = flapCycle(o.t ?? 0, 1.6, 0.8);
    const fwd = v3(-Math.sin(ry), 0, -Math.cos(ry)), side = v3(Math.cos(ry), 0, -Math.sin(ry));
    const foot = s => at.clone().addScaledVector(side, s * 0.62).add(v3(0, lerp(1.2, 0.36, k), 0));
    const p = at.clone().addScaledVector(fwd, -0.55).add(v3(0, 0, 0));
    return { p, ry, bodyY: lerp(3.4, 2.75, k), pitch: lerp(0.55, 0.62, k), wing: 1, flap: 0.5 + fc.flap * 0.6, flex: fc.flex, sweep: 0.3,
      neck: [0.45, 0], head: [0.7, 0, 0], beak: 0.55, tail: { pitch: 0.95, fan: 1 },
      legs: { L: { at: foot(-1), open: 1 - k, curl: 0.15 * k, foot: 0 }, R: { at: foot(1), open: 1 - k, curl: 0.15 * k, foot: 0 } } }; };
  // where the held torso goes: below the pelvis, between the feet, its front along the parrot's forward (rotated by o.face)
  P.gripFrame = (o) => { const ry = o.ry ?? 0, pitch = o.pitch ?? 0.85, bodyY = o.bodyY ?? 2.0;
    const q = new THREE.Quaternion().setFromEuler(new THREE.Euler(-pitch, ry, 0, 'YXZ')), hip = o.p.clone().add(v3(0, bodyY, 0)).add(v3(0, -0.4, 0.05).applyQuaternion(q));
    const c = hip.clone().add(v3(0, -(o.drop ?? 2.35), 0)).addScaledVector(v3(-Math.sin(ry), 0, -Math.cos(ry)), o.ahead ?? 0.15);
    return { c, ry: ry + (o.face ?? 0), q: new THREE.Quaternion().setFromAxisAngle(v3(0, 1, 0), ry + (o.face ?? 0)) }; };
  // the inverse of gripFrame: the root p that puts the held torso centre at c (same o: ry, pitch, bodyY, drop, ahead)
  P.carryP = (c, o = {}) => { const g = P.gripFrame({ ...o, p: v3(0, 0, 0) }); return c.clone().sub(g.c); };
  // the box the talons wrap: the held person's torso + both arms (arms down) in the torso's frame (SET.partBox format)
  P.heldBox = (id, parts = ['Torso', 'ArmL', 'ArmR'], pad = 0.0) => { const T = SET.partBox(id, 'Torso'), ax = T.ax.map(a => a.clone()), mn = [Infinity, Infinity, Infinity], mx = [-Infinity, -Infinity, -Infinity];
    for (const k of parts) { const Bp = SET.partBox(id, k); for (let i = 0; i < 8; i++) { const c = Bp.c.clone(); for (let a = 0; a < 3; a++) c.addScaledVector(Bp.ax[a], ((i >> a) & 1 ? 1 : -1) * Bp.h[a]);
      const d = c.sub(T.c); for (let a = 0; a < 3; a++) { const x = d.dot(ax[a]); mn[a] = Math.min(mn[a], x); mx[a] = Math.max(mx[a], x); } } }
    const c = T.c.clone(); for (let a = 0; a < 3; a++) c.addScaledVector(ax[a], (mn[a] + mx[a]) / 2);
    return { c, ax, h: [0, 1, 2].map(a => (mx[a] - mn[a]) / 2 + pad) }; };
  // the point under foot k where a hanging person's hands go (the toes close round them: pass grip { box: hands box })
  P.hangPoint = (k) => LG[k].foot.localToWorld(v3(0, -0.62, 0));
  // carry: both feet on the two sides of the held torso box (world), soles inward, toes wrapped
  P.carry = (o) => { const t = o.t ?? 0, fc = flapCycle(t, o.f ?? 1.25, o.amp ?? 1), B = o.box, ry = o.ry ?? 0;
    const pose = { p: o.p, ry, bodyY: o.bodyY ?? 2.0, pitch: o.pitch ?? 0.85, wing: 1, flap: fc.flap, flex: fc.flex, sweep: 0.1, neck: [-0.15, 0], head: [0.35, 0, 0], beak: o.beak ?? 0.1, tail: { pitch: 1.1, fan: 0.7 }, legs: {} };
    if (B) { const ax = B.ax, side = ax[0].clone().normalize(), fwd = ax[2].clone().normalize().negate();
      for (const [S, s] of [['L', -1], ['R', 1]]) { const sideW = side.clone().multiplyScalar(s);
        const foot = B.c.clone().addScaledVector(sideW, B.h[0] + 0.33 + GRIP_CL).add(v3(0, B.h[1] * 0.25, 0));
        pose.legs[S] = { at: foot, sole: sideW.clone().negate(), fwd, grip: { box: B, close: o.close ?? 1, avoid: o.avoid, live: o.live, out: sideW.clone() }, open: 1 - (o.close ?? 1) }; } }
    return pose; };
  P.land = (o, u) => { const k = smt(0, 1, u), fl = flapCycle(o.t ?? 0, 1.4, 1 - k);
    return { p: o.p.clone().add(v3(0, (1 - k) * (o.h ?? 3.5), 0)), ry: o.ry ?? 0, pitch: lerp(0.75, 0.32, k), wing: 1 - smt(0.55, 1, u), flap: lerp(0.6 + fl.flap * 0.5, 0, k), flex: fl.flex,
      neck: [lerp(-0.2, 0.05, k), 0], head: [lerp(0.4, 0.15, k), 0, 0], tail: { pitch: lerp(0.9, 1.22, k), fan: lerp(1, 0.2, k) },
      legs: k < 0.98 ? undefined : undefined }; };
  P.netThrash = (t, o) => { const t0 = o.t0 ?? 0, side = o.side || 'R', fast = o.fast ?? 0.3, push = smt(t0, t0 + fast, t);
    const sh = Math.sin(t * 9.1) * 0.08, sh2 = Math.sin(t * 7.3 + 1) * 0.1;
    const pose = { p: o.p, ry: o.ry ?? 0, bodyY: 1.75 + sh * 0.3, pitch: 1.05 + sh, roll: sh2 * 0.5, wings: { L: 0.025 + 0.025 * Math.sin(t * 6), R: 0.025 + 0.025 * Math.sin(t * 6.7 + 2) }, flap: 0.15 * Math.sin(t * 8),   // pinned under the net: wings jerk against the folded pose (a half-open wing reads as slats)
      neck: [0.2 + sh, 0.3 * Math.sin(t * 2.3)], head: [0.25, 0.35 * Math.sin(t * 3.1), sh2], beak: 0.55 + 0.4 * Math.max(0, Math.sin(t * 5.3)), tail: { pitch: 1.0, fan: 0.9 }, legs: {} };
    const other = side === 'R' ? 'L' : 'R'; pose.legs[other] = { pitch: -0.5, bend: 1.5, foot: 0.6, curl: 0.6 };   // (REVIEW 0: tucked; it dug 1.7 m into the street)
    if (o.target) { const rest = o.p.clone().add(v3(0, 0.6, 0)), at = rest.clone().lerp(o.target, 0.85 * push); pose.legs[side] = { at, open: push, curl: 0.2 * (1 - push), sole: o.target.clone().sub(rest).normalize().negate().add(v3(0, -0.3, 0)).normalize() }; }
    return pose; };
  P.reachOpen = (t, o) => { const tr = 0.04 * Math.sin(t * 13) + 0.03 * Math.sin(t * 7.7), base = P.netThrash(t, { ...o, t0: -1e9, fast: 0.25 });
    if (o.target) base.legs[o.side || 'R'] = { at: o.target.clone().add(v3(tr, tr * 0.5, 0)), open: 1, curl: 0, sole: o.sole || v3(0, -0.4, 1).normalize() };
    base.beak = 0.25; return base; };
  P.burst = (t, t0, o) => { const u = smt(t0, t0 + (o.dur ?? 1.6), t), fc = flapCycle(t, 1.6, 1);
    const p = o.p.clone().add(v3(0, u * (o.h ?? 9), 0)); const pose = { p, ry: o.ry ?? 0, bodyY: 2.2, pitch: lerp(0.9, 0.7, u), wing: 1, flap: fc.flap, flex: fc.flex, sweep: 0.1, neck: [-0.1, 0], head: [0.3, 0, 0], beak: 0.4, tail: { pitch: 1.05, fan: 0.9 },
      legs: { L: { pitch: 0.4, bend: 0.8, curl: 0.5 }, R: { pitch: 1.0, bend: 0.2, foot: 0.4, curl: 0.55 } } };
    return { pose, u }; };
  P.bread = (t, o) => { const u = smt(o.t0 ?? 0, (o.t0 ?? 0) + 0.8, t); const base = P.perch({ ...o, t });
    const dp = o.depth ?? 0.5;   // how deep it leans (0..1): 0.5 = beak ~3.9 m above its feet, 1 = down to ~2.4 m
    // (REVIEW 0: the tail lifts in line with the body as it leans, it hung down into the roof behind its perch)
    return { ...base, tail: o.tail || { pitch: lerp(0.7, 0.6, u), fan: 0.35 }, pitch: lerp(0.32, 0.32 + 0.43 * dp, u), neck: [lerp(0.05, 0.05 + 0.55 * dp, u), 0], head: [lerp(0.15, 0.15 + 0.25 * dp, u), 0, 0], beak: 0.6 * smt((o.t0 ?? 0) + 0.3, (o.t0 ?? 0) + 0.8, t) * (1 - smt((o.t1 ?? 99), (o.t1 ?? 99) + 0.3, t)) }; };
  // a waddle with PLANTED feet: step i lifts one foot from plant i-1 to plant i+1 while the other stays put; the body follows
  P.walkPose = (t, o) => { const T = o.T ?? 0.9, L = o.L ?? 1.6, n = o.steps ?? 4, ry = o.ry ?? 0, from = o.from;
    const fwd = v3(-Math.sin(ry), 0, -Math.cos(ry)), side = v3(Math.cos(ry), 0, -Math.sin(ry));
    const s = Math.max(0, Math.min(n, (t - (o.t0 ?? 0)) / T)), i = Math.min(n - 1, Math.floor(s)), f = s - i;
    const plant = (k, sd) => from.clone().addScaledVector(fwd, Math.max(0, Math.min(n, k)) * L * 0.5 + (k <= 0 ? 0 : 0)).addScaledVector(side, sd * 0.74).add(v3(0, 0.31, 0));
    // feet: R plants at even step counts, L at odd; foot of step i swings from k = i - 1 to k = i + 1
    const footAt = sd => { const isR = sd > 0; const mine = (i % 2 === 0) === isR; let k0 = isR ? (i % 2 === 0 ? i - 1 : i) : (i % 2 === 0 ? i : i - 1);
      if (s >= n) { const lastR = (n - 1) % 2 === 0; return plant(lastR === isR ? n : n - 1, sd); }   // the last swing foot ends at n, the other stays
      if (!mine) return plant(Math.max(0, k0), sd);
      const a = plant(Math.max(0, i - 1), sd), b = plant(i + 1, sd), e = f * f * (3 - 2 * f); const p = a.clone().lerp(b, e); p.y += Math.sin(PI * f) * 0.55; return p; };
    const c = from.clone().addScaledVector(fwd, Math.min(s, n - 0.5) * L * 0.5);   // the body stops between the last two plants
    return { p: c, ry, pitch: 0.38, roll: 0.06 * Math.sin(PI * s), wing: 0.02, neck: [0.1, 0], head: [0.1 + 0.08 * Math.sin(2 * PI * s), 0, 0], bodyY: 2.0 + 0.06 * Math.abs(Math.sin(PI * s)),
      legs: { L: { at: footAt(-1) }, R: { at: footAt(1) } } }; };
  // the wing TIPS in hand-local space (the farthest feather vertex from the shoulder, wings spread flat), for the street guard
  const TIP = {}; { P.pose({ p: v3(0, -500, 0), wing: 1, flap: 0, streetSafe: false }); for (const S of ['L', 'R']) { const w = W[S], sh = wpos(w.wing); let best = null, bd = -1; const pv = v3();
      w.hand.traverse(n => { if (!n.isMesh || !n.geometry.attributes.position) return; const pa = n.geometry.attributes.position; n.updateMatrixWorld(true);
        for (let k = 0; k < pa.count; k += 3) { pv.fromBufferAttribute(pa, k).applyMatrix4(n.matrixWorld); const d = pv.distanceTo(sh); if (d > bd) { bd = d; best = pv.clone(); } } });
      if (best) TIP[S] = w.hand.worldToLocal(best); } }
  P.reset();
  SET.PAR23 = P;
  return P;
}

// ============================================================================================================== WORM
//   WORM.root (Group 'Worm23', userData.qaProp = true), WORM.segs, WORM.head. Rest GLB = straight up; every ring's vertices are
//   bent onto the spine each pose (seamless skin, each ring keeps its own node + tight box for the QA).
//   WORM.pose(o)  o = { base (world v3: the hole centre ON the street), rise (-0.35 = the head 4.5 m down the pit .. 0 = mouth at the
//     street .. 1 = risen 12.9 m .. 1.2), lean (v3: horizontal head offset at full height), aim (world v3) + bend 0..1 (the head turns /
//     the spine curls toward aim) + reach (m the head moves toward aim), mouth 0..1, sway (rad phase: a slow S through the body),
//     depth (m of body drawn below the street: 4.5) }. The spine's bend radius is clamped >= WORM.RMIN (bend eased back): no kinks.
//   WORM.reset()  hidden.  WORM.mix(A, B, w), WORM.ramp(t, t0, dur)
//   --- motions (return pose objects) ---
//   WORM.riseOut(t, t0, o)    (27, 34) straight up out of the hole: rise -0.35 -> 1 over o.dur (1.6 s, eased), the mouth opens on
//                             o.mouthAt (default t0 + dur * 0.7) over 0.4 s, a slow sway
//   WORM.lunge(t, t0, o)      (31) from risen, curls down at o.target over o.dur (0.6 s): bend 0 -> 0.85, reach -> o.reach (3), mouth wide
//   WORM.snap(t, tShut, o)    (32, 34) the mouth snaps shut on air: open until tShut - 0.25, shut at tShut (>= 0.25 s close)
//   WORM.sink(t, t0, o)       (32) back down the hole: rise 1 -> -0.35 over o.dur (1.4 s)
//   --- measures ---  WORM.mouthC(), WORM.mouthR(), WORM.box(), WORM.topY(), WORM.minBendR()
// cut mesh m into nx*ny*nz tiles by triangle centroid (local box grid); m stays as an empty-geometry holder, tiles are its children
export function splitMesh23(THREE, m, [nx, ny, nz]) {
  const g0 = m.geometry.index ? m.geometry.toNonIndexed() : m.geometry.clone(); g0.computeBoundingBox(); const bb = g0.boundingBox, pa = g0.attributes.position, nT = pa.count / 3;
  const cell = new Int32Array(nT), sz = bb.getSize(new THREE.Vector3()), n = [nx, ny, nz];
  for (let t = 0; t < nT; t++) { let id = 0; for (let a = 0; a < 3; a++) { const c = (pa.getComponent(t * 3, a) + pa.getComponent(t * 3 + 1, a) + pa.getComponent(t * 3 + 2, a)) / 3;
      const k = Math.min(n[a] - 1, Math.max(0, Math.floor((c - bb.min.getComponent(a)) / Math.max(1e-6, sz.getComponent(a)) * n[a]))); id = id * n[a] + k; } cell[t] = id; }
  const names = Object.keys(g0.attributes); let made = 0;
  const holder = new THREE.Group(); holder.name = m.name; holder.position.copy(m.position); holder.quaternion.copy(m.quaternion); holder.scale.copy(m.scale);
  const par = m.parent; par.add(holder); for (const c of [...m.children]) holder.add(c); par.remove(m);
  for (let id = 0; id < nx * ny * nz; id++) { const tris = []; for (let t = 0; t < nT; t++) if (cell[t] === id) tris.push(t); if (!tris.length) continue;
    const g = new THREE.BufferGeometry();
    for (const nm of names) { const A = g0.attributes[nm], isz = A.itemSize, arr = new A.array.constructor(tris.length * 3 * isz);
      let o = 0; for (const t of tris) for (let v = 0; v < 3; v++) for (let c = 0; c < isz; c++) arr[o++] = A.array[(t * 3 + v) * isz + c];
      g.setAttribute(nm, new THREE.BufferAttribute(arr, isz, A.normalized)); }
    g.computeBoundingBox(); g.computeBoundingSphere(); const tile = new THREE.Mesh(g, m.material); tile.name = m.name + '_' + (made++); tile.castShadow = tile.receiveShadow = true; holder.add(tile); }
  return holder; }
export const WORM23G = { height: 12.9, radius: 0.95, segLen: 0.52, segs: 36 };
export function worm23GLB(E, opt = {}) {
  const { THREE, v3, world, SET } = E; const PI = Math.PI;
  if (!GLB_W) throw new Error('creature23: assets/t23_worm.glb missing (python3 src/models/t23_worm.py)');
  const root = GLB_W.scene.clone(true); root.name = opt.name || 'Worm23'; world.add(root);
  const byName = {}; root.traverse(n => { byName[n.name] = n; if (n.isMesh) { n.castShadow = true; n.receiveShadow = true; n.userData.qaNoSurf = true; if (n.material) n.material.envMapIntensity = 0.55; } });
  const J = nm => { const j = byName[nm]; if (!j) throw new Error('creature23: worm node ' + nm + ' missing'); return j; };
  const SL = WORM23G.segLen, NS = WORM23G.segs, H = WORM23G.height;
  const segs = [];
  root.updateMatrixWorld(true);
  for (let k = 0; k < NS; k++) { const kk = String(k).padStart(2, '0'), n = J('Seg' + kk), ms = [];
    const nInv = new THREE.Matrix4().copy(n.matrixWorld).invert(), tmp = v3();
    n.traverse(m => { if (!m.isMesh) return; m.geometry = m.geometry.clone(); m.frustumCulled = false; const pa = m.geometry.attributes.position;
      // rest vertex (in the Seg node's space: y 0 .. -SL) -> (local x, arc distance below the head top d, local z)
      const rel = new THREE.Matrix4().multiplyMatrices(nInv, m.matrixWorld), rest = new Float32Array(pa.count * 3);
      for (let i = 0; i < pa.count; i++) { tmp.fromBufferAttribute(pa, i).applyMatrix4(rel); rest[i * 3] = tmp.x; rest[i * 3 + 1] = k * SL - tmp.y; rest[i * 3 + 2] = tmp.z; }
      // (qagate3: crease shading, see pose(): darker grey-pink in the groove between rings, pinker toward the head)
      if (!m.geometry.attributes.color) { const col = new Float32Array(pa.count * 3);
        for (let i = 0; i < pa.count; i++) { const d = rest[i * 3 + 1], u = Math.max(0, Math.min(1, d / SL - k)), cr = Math.pow(1 - Math.sin(Math.PI * u), 4), hp = 1 - smt(0.4, 2.6, d);
          const wt = 1 - 0.55 * (1 - smt(0, 1.6, d));   /* fix23: a darker, wet flesh tip (the snout leads out of the hole) */
          col[i * 3] = (1 - 0.30 * cr) * (0.25 + 0.75 * wt); col[i * 3 + 1] = (1 - 0.40 * cr) * (1 - 0.13 * hp) * (wt - 0.1 * (1 - wt)); col[i * 3 + 2] = (1 - 0.38 * cr) * (1 - 0.11 * hp) * (wt - 0.08 * (1 - wt)); }
        m.geometry.setAttribute('color', new THREE.BufferAttribute(col, 3)); }
      for (const mt of [].concat(m.material)) if (mt && /skin|saddle/i.test(mt.name || '')) mt.vertexColors = true;
      ms.push({ m, rest }); });
    segs.push({ n, ms, k }); }
  // (qagate3: every other mesh sharing a vertex-coloured skin material (the head collar) gets plain white colours: missing = black)
  root.traverse(n => { if (!n.isMesh || n.geometry.attributes.color) return; if (![].concat(n.material).some(mt => mt && mt.vertexColors)) return;
    n.geometry = n.geometry.clone(); const nv = n.geometry.attributes.position.count, c = new Float32Array(nv * 3).fill(1); if (/^Head/.test(n.name) || /^Head/.test(n.parent && n.parent.name || '')) for (let i = 0; i < nv; i++) { c[i * 3] = 0.68; c[i * 3 + 1] = 0.47; c[i * 3 + 2] = 0.49; }   /* fix23: the collar a darker wet flesh (was 1 / 0.86 / 0.88: pale icing at the snout tip) */ n.geometry.setAttribute('color', new THREE.BufferAttribute(c, 3)); });
  const head = J('Head'), lips = [], teeth = [];
  head.traverse(c => { if (/^Lip\d\d$/.test(c.name)) lips.push(c); if (/^Tooth\d_\d\d$/.test(c.name)) teeth.push(c); });
  const RQ = new Map(); for (const c of [...lips, ...teeth]) RQ.set(c, c.quaternion.clone());
  // (qagate3: every fang its own slant (deterministic): a neat upright ring read as birthday candles)
  const TJ = new Map(); teeth.forEach((c, i) => { const h1 = Math.sin(i * 12.9898 + 4.1) * 43758.5453, h2 = Math.sin(i * 78.233 + 1.7) * 12345.678; TJ.set(c, [((h1 - Math.floor(h1)) - 0.5) * 0.5, ((h2 - Math.floor(h2)) - 0.5) * 0.45]); });
  { const sk = new Set(); root.traverse(n => { if (!n.isMesh) return; for (const mt of [].concat(n.material)) if (mt && /skin|saddle/i.test(mt.name || '') && !sk.has(mt)) { sk.add(mt); mt.roughness = 0.3; } }); }   // (qagate3: a wet sheen: flesh, not icing)
  // (qagate2: the 16 lip lobes at 0.45 size: full size they hid the fangs whenever the mouth was not wide open, the closed / half-open
  //  mouth read as a pink bun / a cupcake crown of petals (L32 snap, L31-32 at the hole); smaller, the fangs show: open = a ring of fangs,
  //  shut = the fangs clenched to a point)
  for (const c of lips) c.scale.multiplyScalar(0.62);   // (qagate3: 0.45 -> 0.62, in flesh red: a fleshy lip ring, not beads)
  { const tm = new Set(); for (const c of teeth) c.traverse(n => { if (n.isMesh && n.material && !tm.has(n.material)) { tm.add(n.material); n.material.color.multiply(new THREE.Color(0.97, 0.9, 0.72)); } }); }   // (qagate3: ivory fangs, not frosting white)
  { const seen = new Set(); for (const c of lips) c.traverse(n => { if (!n.isMesh) return; const mt = n.material; if (!mt || seen.has(mt)) return; seen.add(mt); if (mt.color) mt.color.multiply(new THREE.Color(0.7, 0.36, 0.38)); if (mt.roughness != null) mt.roughness = 0.3; }); }   // (qagate3: raw gum-red flesh, wet, not pink marshmallows)
  root.userData.qaProp = true;
  const RMIN = 3.0, NSMP = 140;
  const Zax = v3(0, 0, 1), Xax = v3(1, 0, 0);
  let last = null;
  const build = (o, bend) => {
    const B = o.base.clone(), rise = Math.max(-0.35, Math.min(1.2, o.rise ?? 1)), Hh = rise * H;
    const lean = (o.lean || v3(0, 0, 0)).clone().multiplyScalar(Math.max(0, Math.min(1, rise)));
    const Hd = B.clone().add(v3(0, Hh, 0)).add(lean); const hdir = v3(0, 1, 0);
    if (o.aim && bend > 0) { const d = o.aim.clone().sub(Hd).normalize(); hdir.lerp(d, Math.min(1, bend)).normalize(); Hd.addScaledVector(d, (o.reach ?? 0) * Math.min(1, bend / Math.max(1e-3, o.bend ?? bend))); }
    const depth = o.depth ?? 4.5, deep = B.clone().add(v3(0, -Math.max(depth + 2, 2 - Hh + depth), 0));
    const wv = smt(0.6, 2.5, Hh);   // short / under the street: a straight vertical spine; risen: the bendy cubic
    const c1 = deep.clone().lerp(Hd, 0.4).lerp(B.clone().add(v3(0, Math.max(0.5, Hh * 0.45), 0)), wv), c2 = deep.clone().lerp(Hd, 0.75).lerp(Hd.clone().addScaledVector(hdir, -Math.max(0.8, Math.max(0, Hh) * 0.35 + 0.8)), wv);
    return { curve: new THREE.CubicBezierCurve3(deep, c1, c2, Hd), B, Hh, depth };
  };
  const minR = (curve) => { let r = Infinity; const n = 60, L = curve.getLength(); let tp = curve.getTangentAt(0);
    for (let i = 1; i <= n; i++) { const t = curve.getTangentAt(i / n), a = Math.acos(Math.max(-1, Math.min(1, t.dot(tp)))); if (a > 1e-5) r = Math.min(r, (L / n) / a); tp = t; } return r; };
  const Wm = { root, segs, head, lips, teeth, RMIN, mix: mixPose, ramp: (t, t0, dur = 0.25) => smt(t0, t0 + Math.max(0.25, dur), t),
    reset() { root.visible = false; },
    pose(o = {}) {
      root.visible = true; root.position.set(0, 0, 0); root.quaternion.identity(); root.updateMatrixWorld(true);
      let bend = o.bend ?? 0, G = build(o, bend);
      for (let it = 0; it < 8 && minR(G.curve) < RMIN && bend > 0; it++) { bend *= 0.82; G = build(o, bend); }
      const { curve } = G, total = curve.getLength();
      // samples from the HEAD (i = 0) down: position, rotation-minimising frame
      const P = [], T = [], X = [], Zf = []; let xr = null;
      for (let i = 0; i <= NSMP; i++) { const u = 1 - i / NSMP, p = curve.getPointAt(u), t = curve.getTangentAt(u).normalize(); P.push(p); T.push(t);
        if (!xr) { xr = v3(1, 0, 0).sub(t.clone().multiplyScalar(t.x)); if (xr.lengthSq() < 1e-6) xr = v3(0, 0, 1).sub(t.clone().multiplyScalar(t.z)); xr.normalize(); }
        else { xr = xr.clone().sub(t.clone().multiplyScalar(xr.dot(t))).normalize(); }
        X.push(xr); Zf.push(v3().crossVectors(xr, t)); }
      const sw = o.sway ?? 0, Hh = Math.max(0.5, G.Hh);
      // (qagate3: CREATURE READ. From the side the worm was a stack of tyres with a flat, rim-flared top, and short in the hole a
      //  birthday cake (white drum, pink dots, upright white fangs = candles; L27 rise, L32 'bites ... under my sneakers').
      //  (a) the head end TAPERS to a snout when the mouth is shut (head 0.6x, body back to full radius over 2.2 m) and flares to the
      //  full round maw as it opens; (b) the ring grooves shallower (0.075 -> 0.05 bulge) but SHADED (vertex colours, built once: a
      //  grey-pink crease between rings, a fleshier pink head end): annuli of flesh, not tyres / cream; (c) the lip beads in gum-red flesh, not pink sprinkles.)
      // (fix23: SNOUT FIRST. Short out of the hole (< 2-6 m) with the mouth shut, the head end tapers further (head 0.6 -> 0.35x, the
      //  taper 2.2 -> 4 m long): a pointed snout with the clenched fangs at its tip breaks the street first, never a flat drum / cake)
      const mo = clamp01(o.mouth ?? 0), sn = (1 - smt(2.0, 6.0, G.Hh)) * (1 - smt(0, 0.35, mo)), sn2 = (1 - smt(0.4, 2.0, G.Hh)) * (1 - smt(0, 0.35, mo)), HS = (0.6 + 0.4 * Math.pow(mo, 0.7)) * (1 - 0.42 * sn - 0.2 * sn2), TL = 2.2 + 1.8 * sn;   // (sn2: the first ~1 m out the tip is narrower still, a probing finger tip)
      const tpr = d => (HS + (1 - HS) * smt(0, TL, d)) * (1 - 0.16 * Math.exp(-Math.pow((d - 1.0) / 0.55, 2)) * smt(0.25, 0.5, mo));   // (qagate3: the open maw flares off a NECK: a trumpet, not a drum)
      const grv = (d, k) => { if (k >= 8 && k <= 11) return 1; const u = clamp01(d / SL - k), bb = Math.pow(Math.sin(Math.PI * u), 0.65); return (1 + 0.05 * bb - 0.05 * 0.35) / (1 + 0.075 * bb - 0.075 * 0.35); };
      const swayOff = d => (sw ? Math.sin(sw + d * 0.8) * 0.28 * smt(0.3, 3.0, d) * (1 - smt(Hh * 0.75, Hh + 0.5, d)) : 0);
      const at = d => { const f = Math.max(0, Math.min(NSMP, d / total * NSMP)), i = Math.min(NSMP - 1, Math.floor(f)), w = f - i;
        const p = P[i].clone().lerp(P[i + 1], w), t = T[i].clone().lerp(T[i + 1], w).normalize(), x = X[i].clone().lerp(X[i + 1], w); x.sub(t.clone().multiplyScalar(x.dot(t))).normalize();
        const z = v3().crossVectors(x, t); const so = swayOff(d); if (so) p.addScaledVector(x, so);
        return { p, t, x, z }; };
      // the street crossing (rings deeper than depth below it are hidden)
      let dStreet = total; for (let i = 0; i < NSMP; i++) if (P[i].y >= G.B.y && P[i + 1].y < G.B.y) { dStreet = (i + (P[i].y - G.B.y) / (P[i].y - P[i + 1].y)) / NSMP * total; break; }
      const dMax = dStreet + G.depth, M4 = new THREE.Matrix4(), q = new THREE.Quaternion(), inv = new THREE.Matrix4(), wv = v3();
      for (const S of segs) { const d0 = S.k * SL; const vis = !(d0 > dMax || d0 > total - 0.05); S.n.visible = vis; for (const o of S.ms) o.m.visible = vis; if (!vis) continue;   // meshes too: the QA reads mesh.visible only
        const F = at(d0 + SL / 2); M4.makeBasis(F.x, F.t, F.z); q.setFromRotationMatrix(M4); S.n.position.copy(F.p); S.n.quaternion.copy(q); S.n.scale.set(1, 1, 1); S.n.updateMatrixWorld(true);
        for (const { m, rest: r } of S.ms) { m.updateMatrixWorld(true); inv.copy(m.matrixWorld).invert(); const pa = m.geometry.attributes.position;
          for (let i = 0; i < pa.count; i++) { const dv = r[i * 3 + 1], Fi = at(Math.min(total, dv)), sc = tpr(dv) * grv(dv, S.k); wv.copy(Fi.p).addScaledVector(Fi.x, r[i * 3] * sc).addScaledVector(Fi.z, r[i * 3 + 2] * sc).applyMatrix4(inv); pa.setXYZ(i, wv.x, wv.y, wv.z); }
          pa.needsUpdate = true; m.geometry.computeVertexNormals(); m.geometry.computeBoundingBox(); m.geometry.computeBoundingSphere(); } }
      const F0 = at(0); M4.makeBasis(F0.x, F0.t, F0.z); head.position.copy(F0.p); head.quaternion.setFromRotationMatrix(M4); head.scale.set(HS, HS * (1 + 1.1 * sn), HS);   /* fix23: the snout head stretched along its axis: the puckered gum-red lips + clenched fangs make a pointed tip */ head.visible = G.Hh > -G.depth - 0.5; head.traverse(n => { if (n.isMesh) n.visible = head.visible; });
      const m = clamp01(o.mouth ?? 0);
      for (const L of lips) L.quaternion.copy(RQ.get(L)).multiply(new THREE.Quaternion().setFromAxisAngle(Zax, lerp(1.05, -0.85, m)));
      for (const Tt of teeth) { const rg = Tt.userData.ring || 1; const jt = TJ.get(Tt); Tt.quaternion.copy(RQ.get(Tt)).multiply(new THREE.Quaternion().setFromAxisAngle(Zax, lerp(1.25 - 0.1 * rg, -0.5 + 0.12 * rg + jt[0], m))).multiply(new THREE.Quaternion().setFromAxisAngle(Xax, jt[1] * m)); }
      root.updateMatrixWorld(true); last = { total, bend, dStreet };
      return o;
    },
    mouthC() { return head.localToWorld(v3(0, 0.6, 0)); },
    obbClear(B) { const THREE_ = THREE; let m = Infinity, at = ''; root.traverse(n => { if (!n.isMesh || !n.visible) return; let vis = true; for (let q = n; q; q = q.parent) if (!q.visible) vis = false; if (!vis) return;
      n.updateMatrixWorld(true); const g = n.geometry; if (!g.boundingBox) g.computeBoundingBox(); const bb = g.boundingBox, e = n.matrixWorld.elements;
      const ax = [0, 1, 2].map(i => v3(e[i * 4], e[i * 4 + 1], e[i * 4 + 2])), sc = ax.map(a => a.length()); ax.forEach(a => a.normalize());
      const O = { c: bb.getCenter(v3()).applyMatrix4(n.matrixWorld), ax, h: [0, 1, 2].map(i => (bb.max.getComponent(i) - bb.min.getComponent(i)) / 2 * sc[i]) };
      const axes = [...O.ax, ...B.ax]; for (const a of O.ax) for (const b of B.ax) { const c = v3().crossVectors(a, b); if (c.lengthSq() > 1e-6) axes.push(c.normalize()); }
      const d = B.c.clone().sub(O.c); let best = -Infinity;
      for (const L of axes) { const ra = O.h[0] * Math.abs(O.ax[0].dot(L)) + O.h[1] * Math.abs(O.ax[1].dot(L)) + O.h[2] * Math.abs(O.ax[2].dot(L)); const rb = B.h[0] * Math.abs(B.ax[0].dot(L)) + B.h[1] * Math.abs(B.ax[1].dot(L)) + B.h[2] * Math.abs(B.ax[2].dot(L)); best = Math.max(best, Math.abs(d.dot(L)) - ra - rb); }
      if (best < m) { m = best; at = n.name + ' ' + O.c.toArray().map(x => +x.toFixed(2)).join(','); } }); return { m: +m.toFixed(3), at }; },
    mouthR() { return 0.95 * 0.9 * head.scale.x; },
    box() { return new THREE.Box3().setFromObject(root); },
    topY() { return Wm.box().max.y; },
    minBendR() { return last ? last.bend : null; },
  };
  const lerp = (a, b, u) => a + (b - a) * u;
  // ------------------------------------------------------------------ motions
  // (qagate2, o.burst: an ease-OUT rise (fast out of the hole, slowing at the top): the eased-in start held a short flat-topped stub of
  //  rings at the hole for ~0.6 s, read as a stacked cake. The start is 4.5 m down the pit, so the sudden start is never seen)
  Wm.riseOut = (t, t0, o = {}) => { const dur = o.dur ?? 1.6, lin = clamp01((t - t0) / dur), u = o.burst ? 1 - Math.pow(1 - lin, 3) : smt(t0, t0 + dur, t), ma = o.mouthAt ?? t0 + dur * 0.7;
    return { base: o.base, rise: lerp(-0.35, o.to ?? 1, u), lean: o.lean, mouth: (o.mouth0 ?? 0) + (1 - (o.mouth0 ?? 0)) * smt(ma, ma + 0.4, t), sway: 0.6 * Math.sin((t - t0) * 0.9) * u, aim: o.aim, bend: (o.bend ?? 0) * u }; };
  Wm.lunge = (t, t0, o = {}) => { const dur = o.dur ?? 0.6, u = smt(t0, t0 + dur, t);
    return { base: o.base, rise: o.rise ?? 1, lean: o.lean, aim: o.target, bend: 0.85 * u, reach: (o.reach ?? 3) * u, mouth: 1, sway: 0 }; };
  Wm.snap = (t, tShut, o = {}) => ({ mouth: 1 - smt(tShut - Math.max(0.25, o.close ?? 0.25), tShut, t) });
  Wm.sink = (t, t0, o = {}) => { const dur = o.dur ?? 1.4, u = smt(t0, t0 + dur, t); return { base: o.base, rise: lerp(o.from ?? 1, -0.35, u), mouth: 0, lean: o.lean }; };
  Wm.reset();
  SET.WORM23 = Wm;
  return Wm;
}

export function creatures23(E, T23) {
  const PAR = parrot23GLB(E); let WORM = null;
  try { WORM = worm23GLB(E); } catch (e) { console.warn('creature23 worm', e); }
  if (T23) { if (T23.PAR && T23.PAR.root) T23.PAR.root.visible = false; if (T23.WORM && T23.WORM.root && WORM) T23.WORM.root.visible = false; T23.PAR = PAR; if (WORM) T23.WORM = WORM; }
  E.SET.PAR23 = PAR; if (WORM) E.SET.WORM23 = WORM;
  contact23(E, PAR, WORM);   // the measured person + creature contact beats (m23/contact23.js: talonGrab23, talonStrike23, hangClaw23)
  return { PAR, WORM };
}
