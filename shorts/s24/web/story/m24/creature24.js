// s24 "Get To The Bank" - THE RAM RIG on the modelled GLB (web/story/m24/creature24.js)
//   assets/t24_ram.glb  <- src/models/t24_ram.py      proof: web/test/creature24.js (TEST=creature24), docs/RAM_24.md
// Replaces the design block-out (m24/ram24.js) KEEPING ITS POSE API (a superset): RAM.pose(o), RAM.mix, RAM.ramp, RAM.HEADLOW,
// RAM.stand / butt / bleat / sniff / yawn / lie, the measures box(), headC(), noseTip(), foreheadC(), hornTips(), hoofP(k), reset().
// EVERYTHING is a pure function of its arguments (acts pass word-keyed times, t0 = W(line, 'word')); nothing reads the clock,
// nothing is carried between frames. Every transition is a smoothstep >= 0.25 s.
//
//   import { ram24g } from './m24/creature24.js';
//   const RAM = ram24g(E, { hide: T24 && T24.RAM })     builds it into E.world, hides an old block-out root if given, SET.RAM24G = RAM
//
// THE RAM: rest = facing -z (ry PI = charging SOUTH down Main Street, toward the bank), its RIGHT side +x. Root = the ground point
// between the four hooves. Sizes (measured at load, RAM.DIM): standing ~11 m to the horn tops, withers ~8.6 m, ~15.5 m nose to rump.
//
// RAM.pose(o)  o = {
//   p (world v3: root ground point), ry, bodyY (default 6.3), lift (m, added), pitch (+ = nose down), roll,
//   neck [pitch (+ down), yaw], head [pitch (+ down), yaw, roll], jaw 0..1, lid { L, R } | lidAll 0 open .. 1 shut,
//   look [x, y] (-1..1 pupils: + x = to the ram's right, + y = up) | lookAt (world v3: both eyes turn to it, clamped),
//   ear 0..1 (pinned back), flare 0..1 (nostrils), tail (rad, + = up),
//   ground (fn (x, z) -> y) | gy (number): the surface the hooves stand on (default p.y),
//   legs { FL|FR|BL|BR: { at (world v3: the SOLE target; 2-bone IK, knees forward / hocks back), tip (rad: hoof pitch, + = heel up),
//                         | hip, knee, hoof (FK angles, + hip = swing forward) } }   (a leg left out stands on the ground under its hip)
//   visible }
// RAM.mix(A, B, w) blends poses (numbers / arrays / v3 / nested); RAM.ramp(t, t0, dur) smoothstep >= 0.25 s.
//
// --- motions (each RETURNS a pose object; mix them, then RAM.pose(it)) ---
// RAM.gait(o)          PLANTED-HOOF locomotion (no foot sliding: every hoof is fixed in the world while it is down; footprints are
//                      a function of the distance travelled s only, so any s(t), forward, back, slowing, is consistent).
//                      o = { s (m travelled), from (world v3) + ry  | path (s -> { p, ry }), gait 'walk' | 'gallop' | 'bound',
//                            ground (fn), head / neck (overrides), t (breath), calm 0..1 }  -> a pose with legs.at set
// RAM.charge(o)        = gait gallop + HEADLOW (head LOWERED, horns forward, eyes up on the door)
// RAM.walkHome(o)      = gait walk + calm head (lids half, ears soft): the slow calm walk home
// RAM.arcPath(o)       a path: from, ry0, then an arc (radius r, turn ang, + = to its left) then straight on: for the turn + bound
// RAM.hook(u)          (1, 34) the horn-hook: head dips under (u 0 .. 0.35), tosses up (0.35 .. 0.75), back to the charge (1)
// RAM.hookP(S)         world point at the low front of horn S's curl (where a person is caught); RAM.hornFrame(S) its frame
// RAM.toss(u, o)       the person's flight from the horn onto the back, in BODY space: o { c0L (BODY-space torso centre at the
//                      release: take it with the ram posed AT the release), apex, out (first out to the side), seatOff }
//                      -> { c (world), spin (rad: a back flip, 0 -> -2 PI) }; lands on RAM.seat() at u = 1
// RAM.seat()           world point on the top of the back (between the shoulders): a rider's seat; RAM.seatFrame() { c, q }
// RAM.butt(u)          the strike pose (head driven in, back legs braced); RAM.buttAt(t, tHit, o) the full strike over time:
//                      wind-up, drive (forehead reaches the door plane AT tHit), recoil; o { base pose }
// RAM.buttLoop(t, t0, o)  (8) hit the door again and again: back off a few steps, charge in, BOOM, every o.period (1.5 s);
//                      o { door (world point of the strike), ry, ground } -> { pose, hits: [times of the BOOMs] }
// RAM.bleat(u)         (15) the bleat-roar: head up 45 deg, jaw wide, ears back; RAM.bleatAt(t, t0, dur)
// RAM.stomp(t, t0, o)  (20) one front hoof lifts and slams down on o.at AT t0 (then stays planted): o { leg 'FR', base pose }
// RAM.skid(t, t0, o)   (33) skid to a stop: o { from, ry, v0 (m/s), dur (1.2), ground } -> pose (hooves braced, sliding on purpose)
//                      RAM.skidSoles(tb, t0, o) the front soles at time tb (sparks); RAM.sparks(t, t0, o) drives the spark pool
// RAM.sniff(u) / RAM.sniffAt(t, t0, dur)   (33) nose working, nostrils flaring;  RAM.snort(t, t0) head jerk + flare + ear flick
// RAM.noseTo(pose, target)  shifts p along the facing + tilts the head so the nose tip lands ON target (33: nose on the canvas)
// RAM.yawn(u) / RAM.yawnAt(t, t0, dur), RAM.lie(u), RAM.glance(u) (37)
// --- measures ---  box(), headC(), noseTip(), foreheadC(), hornTips(), hookP(S), hoofP(k), seat(), fwd(), obbClear(B), DIM
// All meshes carry userData.qaNoSurf (never ground for the QA); root.userData.qaProp = true (set root.userData.qaHeldBy = id for
// a rider). Big meshes are cut into tiles at load so each box hugs the surface (the QA measures people against mesh boxes).
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';

let GLB = null;
try { GLB = await new GLTFLoader().loadAsync(new URL('../../../assets/t24_ram.glb', import.meta.url).href); } catch (e) { console.warn('creature24: no t24_ram.glb', e); }

export const RAM24G = { bodyY: 6.3 };

// cut mesh m into nx*ny*nz tiles by triangle centroid (as m23 splitMesh23)
function splitMesh(THREE, m, [nx, ny, nz]) {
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
    g.computeBoundingBox(); g.computeBoundingSphere(); const tile = new THREE.Mesh(g, m.material); tile.name = m.name + '_' + (made++); holder.add(tile); }
  return holder; }

export function ram24g(E, opt = {}) {
  const { THREE, v3, world } = E; const PI = Math.PI;
  if (!GLB) throw new Error('creature24: assets/t24_ram.glb missing (python3 src/models/t24_ram.py)');
  if (opt.hide && opt.hide.root) { opt.hide.root.visible = false; if (opt.hide.reset) opt.hide.reset(); }
  const root = GLB.scene.clone(true); root.name = opt.name || 'Ram24'; (opt.parent || world).add(root);
  { const big = []; root.traverse(n => { if (n.isMesh && /^(Body_m|Wool_m|Bib_m|Neck_m|Mane_m|Head_m|Leg..?_m|Pants..?_m|Horn[LR]_m)$/.test(n.name)) big.push(n); });
    for (const m of big) { const nm = m.name; splitMesh(THREE, m, /^(Body|Wool)_m$/.test(nm) ? [3, 3, 6] : /^(Neck|Mane)_m$/.test(nm) ? [2, 3, 3] : /^Head_m$/.test(nm) ? [2, 2, 4] : /^Bib_m$/.test(nm) ? [2, 2, 1] : /^Horn/.test(nm) ? [4, 4, 4] : [1, 3, 1]); } }
  const byName = {}; root.traverse(n => { byName[n.name] = n; if (n.isMesh) { n.castShadow = true; n.receiveShadow = true; n.userData.qaNoSurf = true;
    if (n.material) { n.material.envMapIntensity = 0.45; if (/Ram24_(iris|pupil)/.test(n.material.name)) n.material.envMapIntensity = 0.9; } } });
  const J = nm => { const j = byName[nm]; if (!j) throw new Error('creature24: ram node ' + nm + ' missing'); return j; };
  root.userData.qaProp = true;
  const N = { Root: root, Body: J('Body'), Neck: J('Neck'), Head: J('Head'), Jaw: J('Jaw'), Tail: J('Tail') };
  const LEGK = ['FL', 'FR', 'BL', 'BR'];
  N.legs = {}; for (const k of LEGK) N.legs[k] = { hip: J('Leg' + k), knee: J('Knee' + k), hoof: J('Hoof' + k) };
  N.eyes = {}; N.ears = {}; N.horns = {}; N.nostrils = {};
  for (const S of ['L', 'R']) { N.eyes[S] = { eg: J('Eye' + S), pg: J('Pupil' + S), lidP: J('Lid' + S) }; N.ears[S] = J('Ear' + S); N.horns[S] = J('Horn' + S); N.nostrils[S] = J('Nostril' + S); }
  const REST = new Map(); root.traverse(n => REST.set(n, [n.position.clone(), n.quaternion.clone()]));
  const rp = n => REST.get(n)[0];
  const ud = (n, k, d) => (n.userData && n.userData[k] !== undefined) ? n.userData[k] : d;
  const L1 = ud(N.legs.FR.hip, 'len', 2.35), L2 = ud(N.legs.FR.knee, 'len', 2.05);
  const SOLE = v3(...ud(N.legs.FR.hoof, 'sole', [0, -0.78, -0.22]));
  const NOSE = v3(...ud(N.Head, 'nose', [0, -1.4, -3.3])), BROW = v3(...ud(N.Head, 'brow', [0, 1.25, -0.35])), SEAT = v3(...ud(N.Body, 'seat', [0, 2.75, -1.6]));
  const BODYY = rp(N.Body).y; RAM24G.bodyY = BODYY;
  const TIP = {}, HOOK = {}; for (const S of ['L', 'R']) { TIP[S] = v3(...ud(N.horns[S], 'tip', [0, 0, 0])); HOOK[S] = v3(...ud(N.horns[S], 'hook', [0, -1, 0])); }
  // the eye frames (head space): gaze, the across axis Xg, the up axis Yg (the lid turns about Xg, the pupil about Yg / Xg)
  const EYEF = {}; for (const S of ['L', 'R']) { const g = v3(...ud(N.eyes[S].eg, 'gaze', [S === 'R' ? 1 : -1, 0, -0.6])).normalize(), Zg = g.clone().negate();
    const Xg = v3(0, 1, 0).cross(Zg).normalize(), Yg = Zg.clone().cross(Xg).normalize(); EYEF[S] = { g, Xg, Yg }; }
  const HIP = {}; for (const k of LEGK) HIP[k] = rp(N.legs[k].hip).clone();     // body space
  const X = v3(1, 0, 0), Y = v3(0, 1, 0), Z = v3(0, 0, 1);
  const Q = (ax, a) => new THREE.Quaternion().setFromAxisAngle(ax, a);
  const lerp = (a, b, u) => a + (b - a) * u;
  const clamp = (x, a, b) => Math.max(a, Math.min(b, x));
  const sm = u => { u = clamp(u, 0, 1); return u * u * (3 - 2 * u); };
  const qp = new THREE.Quaternion();
  const setWorldQ = (n, wq) => { n.parent.updateMatrixWorld(true); n.parent.getWorldQuaternion(qp); n.quaternion.copy(qp.invert().multiply(wq)); n.updateMatrixWorld(true); };
  const wpos = n => { n.updateMatrixWorld(true); return n.getWorldPosition(v3()); };
  // aim a joint so its local -y points along dirW; zRef (world) fixes the twist (its local +z toward zRef)
  const aimJ = (j, dirW, zRef) => { const y = dirW.clone().normalize().negate(); let z = zRef.clone().sub(y.clone().multiplyScalar(zRef.dot(y)));
    if (z.lengthSq() < 1e-8) z = v3(0, 0, 1).sub(y.clone().multiplyScalar(y.z)); z.normalize(); const x = v3().crossVectors(y, z);
    setWorldQ(j, new THREE.Quaternion().setFromRotationMatrix(new THREE.Matrix4().makeBasis(x, y, z))); };
  const ROOTQ = () => root.getWorldQuaternion(new THREE.Quaternion());

  let SPK = null;
  const RAM = { root, N, L1, L2, SOLE, BODYY };
  RAM.reset = () => { if (SPK) for (const s of SPK) s.visible = false; root.position.set(0, -500, 0); root.rotation.set(0, 0, 0); root.visible = true; root.userData.qaHeldBy = undefined; for (const [n, [p, q]] of REST) { n.position.copy(p); n.quaternion.copy(q); } root.updateMatrixWorld(true); };
  RAM.fwd = () => v3(0, 0, -1).applyQuaternion(ROOTQ()).setY(0).normalize();
  const groundAt = (o, x, z) => o.ground ? o.ground(x, z) : (o.gy ?? (o.p ? o.p.y : root.position.y));

  // ================================================================================================================ pose
  RAM.pose = (o = {}) => {
    root.visible = o.visible !== false; if (o.p) root.position.copy(o.p); root.rotation.set(0, o.ry || 0, 0);
    N.Body.position.set(0, (o.bodyY ?? BODYY) + (o.lift || 0), 0); N.Body.rotation.set(-(o.pitch || 0), 0, o.roll || 0);
    const nk = o.neck || [0, 0], hd = o.head || [0, 0, 0];
    N.Neck.rotation.set(-(nk[0] || 0), nk[1] || 0, 0, 'YXZ'); N.Head.rotation.set(-(hd[0] || 0), hd[1] || 0, hd[2] || 0, 'YXZ');
    N.Jaw.rotation.set(-0.62 * clamp(o.jaw || 0, 0, 1.2), 0, 0);
    N.Tail.rotation.set(o.tail || 0, 0, 0);
    for (const S of ['L', 'R']) { const s = S === 'R' ? 1 : -1;
      N.ears[S].rotation.set(0.1 * (o.ear || 0), -s * 0.75 * (o.ear || 0), -s * 0.1 * (o.ear || 0));
      const f = 1 + 0.55 * clamp(o.flare || 0, 0, 1.5); N.nostrils[S].scale.set(f, f, 1 + 0.2 * (f - 1)); }
    root.updateMatrixWorld(true);
    // eyes: lids + pupils (eyes on the target, never on people: the acts pass lookAt = the door)
    for (const S of ['L', 'R']) { const e = N.eyes[S], F = EYEF[S], lid = clamp((o.lid && o.lid[S] !== undefined) ? o.lid[S] : (o.lidAll || 0), 0, 1);
      e.lidP.quaternion.copy(Q(F.Xg, lerp(0.95, -0.5, lid)));
      let yaw = 0, pit = 0;
      if (o.lookAt) { const d = e.eg.worldToLocal(o.lookAt.clone()).normalize();        // eye node frame = head space
        yaw = Math.atan2(d.dot(F.Xg.clone().negate()), d.dot(F.g)); pit = Math.asin(clamp(d.dot(F.Yg), -1, 1));
        yaw = clamp(yaw, -0.32, 0.32); pit = clamp(pit, -0.26, 0.26); }
      else if (o.look) { const sgn = S === 'R' ? 1 : -1; yaw = clamp(o.look[0] || 0, -1, 1) * 0.3 * (S === 'R' ? 1 : 1) * (sgn > 0 ? -1 : -1); pit = clamp(o.look[1] || 0, -1, 1) * 0.24; }
      // yaw about Yg (+ = toward -Xg ... sign folded into the atan2 above), pitch about Xg (+ = up)
      e.pg.quaternion.copy(Q(F.Yg, yaw).multiply(Q(F.Xg, pit))); }
    // legs
    const lg = o.legs || {}; const rq = ROOTQ(), fw = v3(0, 0, -1).applyQuaternion(rq), back = fw.clone().negate();
    for (const k of LEGK) { const L = lg[k] || {}, n = N.legs[k];
      if (L.hip !== undefined || L.knee !== undefined) { n.hip.rotation.set(L.hip || 0, 0, L.out || 0); n.knee.rotation.set(-(L.knee || 0) * (k[0] === 'F' ? 1 : -1), 0, 0); n.hoof.rotation.set(L.hoof || 0, 0, 0); n.hip.updateMatrixWorld(true); continue; }
      let at = L.at;
      if (!at) { const hp = HIP[k]; const g = root.localToWorld(v3(hp.x, 0, hp.z)); g.y = groundAt(o, g.x, g.z); at = g; }
      RAM.legIK(k, at, L.tip || 0, fw, back, L.out || 0); if (at.y - groundAt(o, at.x, at.z) > 0.03) RAM._reach[k] = 0; }   // _reach: only hooves meant to be ON the ground
    root.updateMatrixWorld(true); return RAM; };
  // 2-bone IK: hip -> knee -> fetlock, the hoof laid flat (yaw of the root, pitched by tip), the sole ON `at`
  RAM.legIK = (k, at, tip, fw, back) => { const n = N.legs[k]; n.hip.quaternion.identity(); n.hip.updateMatrixWorld(true);
    const H = wpos(n.hip); const side = v3().crossVectors(Y, fw).normalize();            // the ram's left (+ side x fw ...) axis
    const qh = Q(v3(0, 1, 0), Math.atan2(-fw.x, -fw.z)).multiply(Q(X, -tip));          // hoof: yaw, then heel up by tip
    const F = at.clone().sub(SOLE.clone().applyQuaternion(qh));
    let d = F.clone().sub(H); let dl = d.length(); const mx = (L1 + L2) * 0.999, mn = Math.abs(L1 - L2) + 0.05;
    if (dl > mx) { d.multiplyScalar(mx / dl); dl = mx; } if (dl < mn) { d.multiplyScalar(mn / Math.max(dl, 1e-6)); dl = mn; }
    const Fs = H.clone().add(d); const dir = d.clone().normalize();
    const a = (L1 * L1 - L2 * L2 + dl * dl) / (2 * dl), h = Math.sqrt(Math.max(0, L1 * L1 - a * a));
    const pole = (k[0] === 'F' ? fw : back).clone(); const pp = pole.sub(dir.clone().multiplyScalar(pole.dot(dir))).normalize();
    const Kp = H.clone().addScaledVector(dir, a).addScaledVector(pp, h);
    aimJ(n.hip, Kp.clone().sub(H), back); aimJ(n.knee, Fs.clone().sub(Kp), back);
    setWorldQ(n.hoof, qh); RAM._reach = RAM._reach || {}; RAM._reach[k] = +(F.distanceTo(Fs)).toFixed(3); };

  RAM.mix = (a, b, w) => { const r = {}; for (const k of new Set([...Object.keys(a || {}), ...Object.keys(b || {})])) { const x = a ? a[k] : undefined, y = b ? b[k] : undefined;
      if (y === undefined) r[k] = x; else if (x === undefined) r[k] = y; else if (typeof x === 'number' && typeof y === 'number') r[k] = x + (y - x) * w;
      else if (Array.isArray(x) && Array.isArray(y)) r[k] = x.map((q, i) => (typeof q === 'number' ? q + ((y[i] ?? q) - q) * w : q));
      else if (x && x.isVector3 && y && y.isVector3) r[k] = x.clone().lerp(y, w);
      else if (typeof x === 'function' || typeof y === 'function') r[k] = w < 0.5 ? x : y;
      else if (x && typeof x === 'object' && y && typeof y === 'object') r[k] = RAM.mix(x, y, w); else r[k] = w < 0.5 ? x : y; }
    return r; };
  RAM.ramp = (t, t0, dur = 0.3) => sm((t - t0) / Math.max(0.25, dur));
  // world legs of a stand on the ground for a given root (used to blend a gait into a stand without a pop)
  RAM.standLegs = (o) => { const legs = {}; const q = Q(Y, o.ry || 0); for (const k of LEGK) { const hp = HIP[k]; const g = v3(hp.x, 0, hp.z).applyQuaternion(q).add(o.p); g.y = groundAt(o, g.x, g.z); legs[k] = { at: g }; } return legs; };

  // ================================================================================================================ head poses
  RAM.HEADLOW = { neck: [0.55, 0], head: [1.0, 0, 0], ear: 0.7, look: [0, 1], flare: 0.4 };
  RAM.stand = (o = {}) => ({ neck: [0, 0], head: [0, 0, 0], ...o });
  RAM.butt = u => ({ neck: [0.55 + 0.3 * u, 0], head: [1.0 + 0.25 * u, 0, 0], pitch: 0.06 * u, ear: 0.9, lidAll: 0.15 * u, flare: 0.6 });
  RAM.bleat = u => ({ neck: [-0.24 * u, 0], head: [-0.3 * u, 0, 0], jaw: 0.85 * u,   /* (review 0) was -0.38 / -0.42 / 1.0: the face pointed straight up (a donkey bray), the jaw a stick */ ear: 0.85 * u, lidAll: 0.2 * u, flare: 0.9 * u });
  RAM.sniff = u => ({ neck: [0.32, 0], head: [0.55 + 0.05 * Math.sin(u * 2 * PI * 4), 0, 0], lidAll: 0.3, flare: 0.5 + 0.5 * Math.sin(u * 2 * PI * 4), ear: 0.2 });
  RAM.yawn = u => ({ neck: [-0.1 * u, 0], head: [-0.3 * u, 0, 0.06 * u], jaw: 0.95 * u,   /* (review 0) was -0.15 / -0.45 / 1.1 */ lidAll: 0.85 * u, ear: 0.5 * u });
  RAM.glance = u => ({ neck: [0.25 * u, 0], head: [0.35 * u, 0, 0] });
  RAM.CALM = { neck: [0.12, 0], head: [0.18, 0, 0], lidAll: 0.42, ear: 0.15, tail: -0.1 };
  RAM.bleatAt = (t, t0, dur = 1.1) => { const u = sm((t - t0) / 0.3) * (1 - sm((t - t0 - dur + 0.35) / 0.35)); return RAM.bleat(u); };
  RAM.sniffAt = (t, t0, dur = 1.0) => { const w = sm((t - t0) / 0.3) * (1 - sm((t - t0 - dur) / 0.3)); const u = Math.max(0, t - t0) / 1.0; const s = RAM.sniff(u); return { ...s, flare: s.flare * w, head: [0.55 + 0.05 * w * Math.sin(u * 2 * PI * 4), 0, 0] }; };
  RAM.snort = (t, t0) => { const k = Math.exp(-Math.max(0, t - t0) * 7) * sm((t - t0 + 0.12) / 0.25); return { flare: 1.3 * k, dHead: -0.16 * k, ear: 0.7 * k, jaw: 0.12 * k }; };
  RAM.yawnAt = (t, t0, dur = 1.8) => { const u = sm((t - t0) / (dur * 0.45)) * (1 - sm((t - t0 - dur * 0.6) / (dur * 0.4))); return RAM.yawn(u); };

  // ================================================================================================================ GAITS
  // phase offsets (cycles), duty factor, stride (m per cycle), swing height (m)
  const GAITS = {
    walk: { off: { BL: 0.0, FL: 0.25, BR: 0.5, FR: 0.75 }, duty: 0.66, L: 4.4, h: 0.55, bob: 0.07, pitchA: 0.012, crouch: 0.32 },   // crouch: the stance ends stay in reach
    gallop: { off: { BL: 0.0, BR: 0.09, FL: 0.42, FR: 0.52 }, duty: 0.3, L: 9.0, h: 1.35, bob: 0.32, pitchA: 0.06, crouch: 0.32 },
    bound: { off: { BL: 0.0, BR: 0.05, FL: 0.5, FR: 0.55 }, duty: 0.34, L: 7.2, h: 1.5, bob: 0.45, pitchA: 0.09, crouch: 0.3 },
  };
  RAM.GAITS = GAITS;
  const lineP = (from, ry) => s => ({ p: from.clone().add(v3(-Math.sin(ry) * s, 0, -Math.cos(ry) * s)), ry });
  RAM.arcPath = (o) => { const r = o.r ?? 4.5, ang = o.ang ?? PI, sgn = Math.sign(ang) || 1, arcL = Math.abs(ang) * r, ry0 = o.ry0 || 0, from = o.from.clone();
    const fw0 = v3(-Math.sin(ry0), 0, -Math.cos(ry0)), left = v3(-Math.cos(ry0), 0, Math.sin(ry0));       // left of the facing
    const C = from.clone().addScaledVector(left, r * sgn);
    return s => { if (s <= 0) return { p: from.clone().addScaledVector(fw0, s), ry: ry0 };
      if (s <= arcL) { const a = s / r * sgn, ry = ry0 + a; const rel = from.clone().sub(C).applyAxisAngle(Y, a); return { p: C.clone().add(rel), ry }; }
      const ry = ry0 + ang, rel = from.clone().sub(C).applyAxisAngle(Y, ang); return { p: C.clone().add(rel).add(v3(-Math.sin(ry) * (s - arcL), 0, -Math.cos(ry) * (s - arcL))), ry }; }; };
  // o.s0 / o.sEnd: the gait STARTS from a stand at s0 and ENDS in a stand at sEnd (every hoof on the ground under its hip: no pop,
  // no slide): plants before s0 / after sEnd are the stand spots, the first / last swing is compressed to fit.
  RAM.gait = (o) => { const G = { ...GAITS[o.gait || 'walk'], ...(o.G || {}) }, path = o.path || lineP(o.from, o.ry || 0);
    const s0 = o.s0 ?? -1e9, sEnd = o.sEnd ?? 1e9, s = clamp(o.s || 0, s0, sEnd);
    const fr = path(s), ry = fr.ry, rq = Q(Y, ry);
    const legs = {};
    const foot = (k, sx, off = true) => { const f = path(sx), q = Q(Y, f.ry), hp = HIP[k]; const g = v3(hp.x, 0, hp.z + (off ? (k[0] === 'F' ? -0.15 : 0.1) : 0)).applyQuaternion(q).add(f.p); g.y = groundAt(o, g.x, g.z); return g; };
    // the stance of cycle n spans [st, st + duty L]. One that reaches back to the start stand IS that stand spot (under the hip at
    // s0) and is cut short (lifts by s0 + duty L / 2, before the hoof is left out of reach); one that reaches the end stand lands
    // on that spot no earlier than sEnd - duty L / 2. Swings run between the (cut) stances.
    const plant = (k, n) => { const st = (n - G.off[k]) * G.L, en = st + G.duty * G.L; return st <= s0 ? foot(k, s0, false) : en >= sEnd ? foot(k, sEnd, false) : foot(k, st + G.duty * G.L / 2); };
    const span = (k, n) => { let st = (n - G.off[k]) * G.L, en = st + G.duty * G.L; const h = G.duty * G.L / 2;
      if (st <= s0) en = Math.min(en, Math.max(s0 + h, st + 1e-3)); if (en >= sEnd) st = Math.max(st, Math.min(sEnd - h, en - 1e-3)); return [st, en]; };
    for (const k of LEGK) { const n = Math.floor(s / G.L + G.off[k]); const [a0, b0] = span(k, n);
      let nA, nB, sa, sb;
      if (s >= a0 && s <= b0) { legs[k] = { at: plant(k, n), tip: 0 }; continue; }
      if (s > b0) { nA = n; nB = n + 1; sa = b0; sb = span(k, n + 1)[0]; } else { nA = n - 1; nB = n; sa = span(k, n - 1)[1]; sb = a0; }
      const A = plant(k, nA), B = plant(k, nB), a = Math.max(sa, s0), b = Math.min(sb, sEnd);
      if (b <= a + 1e-6 || A.distanceTo(B) < 1e-4) { legs[k] = { at: (s >= b ? B : A).clone(), tip: 0 }; continue; }
      const w = clamp((s - a) / (b - a), 0, 1), e = w * w * (3 - 2 * w);
      const at = A.clone().lerp(B, e); const hs = Math.min(1, A.distanceTo(B) / (G.L * (1 - G.duty) * 0.6));
      at.y += G.h * hs * Math.sin(PI * w) ** 0.8 * (k[0] === 'F' ? 1.0 : 0.85);
      legs[k] = { at, tip: 0.55 * hs * Math.sin(PI * Math.min(1, w * 1.6)) * (w < 0.6 ? 1 : 0.4) }; }
    // body: height from the ground under the hips, pitched to the grade; a gait bob (the suspension) and a pitch rock, both fading
    // to rest at the start / end stands
    const env = Math.min(1, Math.max(0, (s - s0) / (0.6 * G.L)), Math.max(0, (sEnd - s) / (0.6 * G.L))), en = env * env * (3 - 2 * env);
    const gF = groundAt(o, ...xzOf(fr.p, rq, -3.15)), gB = groundAt(o, ...xzOf(fr.p, rq, 3.35));
    const pitchG = Math.atan2(gB - gF, 6.5);
    const bob = en * (G.bob * (0.5 - 0.5 * Math.cos(2 * PI * (s / G.L + 0.1))) - G.crouch);
    const rock = en * G.pitchA * Math.sin(2 * PI * (s / G.L + 0.35));
    const p = fr.p.clone(); p.y = (gF + gB) / 2;
    const hb = en * (o.gait === 'walk' ? 0.05 : 0.12) * Math.sin(2 * PI * (s / G.L * (o.gait === 'walk' ? 2 : 1) + 0.6));
    return { p, ry, lift: bob, pitch: pitchG + rock, roll: en * (o.gait === 'walk' ? 0.02 : 0.01) * Math.sin(2 * PI * s / G.L), legs, tail: o.gait === 'walk' ? -0.05 : 0.25 * en + 0.2 * en * Math.sin(2 * PI * s / G.L), ground: o.ground, gy: o.gy, _hb: hb, _ph: s / G.L, _en: en }; };
  // the planted hoof spots of leg k for s in [sa, sb] (a stomp target is one of them: 20 the book): [{ p, s0, s1 (stance span) }]
  RAM.plants = (o, k, sa, sb) => { const G = { ...GAITS[o.gait || 'walk'], ...(o.G || {}) }, out = [];
    for (let n = Math.floor(sa / G.L + G.off[k]) - 1; n <= Math.ceil(sb / G.L + G.off[k]) + 1; n++) { const st = (n - G.off[k]) * G.L, sMid = st + G.duty * G.L / 2; if (sMid < sa || sMid > sb) continue;
      const g = RAM.gait({ ...o, s: sMid }); out.push({ p: g.legs[k].at.clone(), s0: st, s1: st + G.duty * G.L }); }
    return out; };
  const xzOf = (p, rq, dz) => { const q = v3(0, 0, dz).applyQuaternion(rq).add(p); return [q.x, q.z]; };
  RAM.charge = (o) => { const g = RAM.gait({ gait: 'gallop', ...o }); const hl = RAM.HEADLOW; return { ...g, neck: [hl.neck[0] + 0.5 * g._hb, 0], head: [hl.head[0] - 0.4 * g._hb, 0, 0], ear: hl.ear, look: hl.look, flare: 0.4 + 0.3 * Math.sin(2 * PI * g._ph), ...(o.over || {}) }; };
  RAM.walkHome = (o) => { const g = RAM.gait({ gait: 'walk', ...o }); const c = RAM.CALM; return { ...g, neck: [c.neck[0] + 0.6 * g._hb, 0], head: [c.head[0] - 0.4 * g._hb, 0, 0], lidAll: c.lidAll, ear: c.ear, tail: c.tail, ...(o.over || {}) }; };
  RAM.boundHome = (o) => { const g = RAM.gait({ gait: 'bound', ...o }); return { ...g, neck: [0.1 + 0.4 * g._hb, 0], head: [0.15 - 0.3 * g._hb, 0, 0], ear: 0.3, ...(o.over || {}) }; };
  // legacy FK cycles of the block-out (no ground contact: prefer RAM.gait)
  RAM.gallop = (ph, o = {}) => { const f = k => 2 * PI * (ph + k), sw = o.amp ?? 0.55;
    const leg = (off, front) => { const a = f(off); return { hip: sw * Math.sin(a), knee: Math.max(0, 1.0 * Math.sin(a + (front ? 1.2 : -1.2))), hoof: 0.3 * Math.max(0, Math.sin(a + 2)) }; };
    return { pitch: 0.06 * Math.sin(f(0.15)), lift: 0.3 * Math.abs(Math.sin(f(0.1))) - 0.25, legs: { FL: leg(0.0, 1), FR: leg(0.12, 1), BL: leg(0.5, 0), BR: leg(0.62, 0) }, tail: 0.3 + 0.2 * Math.sin(f(0)) }; };
  RAM.walk = (ph, o = {}) => { const f = k => 2 * PI * (ph + k), sw = o.amp ?? 0.3;
    const leg = (off, front) => { const a = f(off); return { hip: sw * Math.sin(a), knee: Math.max(0, 0.5 * Math.sin(a + (front ? 1.3 : -1.3))) }; };
    return { lift: 0.05 * Math.abs(Math.sin(f(0) * 2)), roll: 0.02 * Math.sin(f(0)), legs: { FL: leg(0, 1), BR: leg(0.25, 0), FR: leg(0.5, 1), BL: leg(0.75, 0) } }; };

  // ================================================================================================================ actions
  // the horn-hook (head dips under the victim, then tosses up and back)
  // the horn-hook (1, 34): the head DIPS deep (neck down, face levelled like grazing, front end lunging low: the right horn's low curl
  // comes down to a person's shoulders, u 0 .. 0.33), then TOSSES up and back (0.3 .. 0.75, the release ~0.76), holds it up (the
  // rider rises clear before the horns swing back), back to the charge head (0.86 .. 1). Run it over >= 3 s (the lift then stays under ~10 m/s: a person on the horn never jumps > 0.5 m a frame). hook(0) = hook(1) = HEADLOW.
  // Returns neck / head plus dPitch / dLift (ADD them to the gait's pitch / lift).
  RAM.HOOKDIP = { neck: 0.9, head: -1.2, pitch: 0.32, lift: -1.7 };   // grazing-low: the curl ~1.9 m up, head >= 0.5 m off the ground
  RAM.hook = u => { const dip = sm(u / 0.3) * (1 - sm((u - 0.33) / 0.4)), toss = sm((u - 0.3) / 0.45) * (1 - sm((u - 0.86) / 0.14)), hl = RAM.HEADLOW, D = RAM.HOOKDIP;
    return { neck: [hl.neck[0] + (D.neck - hl.neck[0]) * dip - 0.85 * toss, 0], head: [hl.head[0] + (D.head - hl.head[0]) * dip - 0.7 * toss, 0, 0], dPitch: D.pitch * dip - 0.08 * toss, dLift: D.lift * dip, ear: 0.8, look: [0, 1], flare: 0.6, _dip: dip, _toss: toss }; };
  RAM.hookP = S => N.horns[S].localToWorld(HOOK[S].clone());
  RAM.hornFrame = S => { const h = N.horns[S]; h.updateMatrixWorld(true); return { m: h.matrixWorld.clone(), p: RAM.hookP(S) }; };
  RAM.seat = () => N.Body.localToWorld(SEAT.clone());
  RAM.seatFrame = () => ({ c: RAM.seat(), q: N.Body.getWorldQuaternion(new THREE.Quaternion()) });
  // the toss: world torso centre c0 at release -> an arc OVER the head (apex o.apex m above the body top) -> the seat, with a back flip
  RAM.toss = (u, o) => { const b = N.Body; b.updateMatrixWorld(true); const c0 = o.c0L ? o.c0L.clone() : b.worldToLocal(o.c0.clone()), c1 = SEAT.clone().add(o.seatOff || v3(0, 0.95, 0)), H = o.apex ?? 4.2;
    // a cubic in body space: straight UP off the horn first (clear of the head), over, then DOWN onto the seat
    const P1 = c0.clone().add(v3(Math.sign(c0.x || 1) * (o.out ?? 0), H, 0)), P2 = c1.clone().add(v3(0, H * 0.8, 0)); const w = clamp(u, 0, 1), a = 1 - w;   // o.out: first OUT to the side (off the horn)
    const c = c0.clone().multiplyScalar(a * a * a).addScaledVector(P1, 3 * a * a * w).addScaledVector(P2, 3 * a * w * w).addScaledVector(c1, w * w * w);
    return { c: b.localToWorld(c), spin: -2 * PI * sm(w) * (o.flips ?? 1) }; };
  // the door strike over time: wind-up (head up a little), drive in (forehead to the door AT tHit), recoil
  RAM.buttAt = (t, tHit, o = {}) => { const wu = sm((t - tHit + 0.75) / 0.4) * (1 - sm((t - tHit + 0.32) / 0.25)), dr = sm((t - tHit + 0.3) / 0.3), rc = sm((t - tHit) / 0.25) * (1 - sm((t - tHit - 0.25) / 0.6));
    const b = RAM.butt(dr * (1 - 0.6 * rc)); return { ...b, neck: [b.neck[0] - 0.35 * wu, 0], head: [b.head[0] - 0.25 * wu + 0.12 * rc, 0, 0], _push: -0.5 * wu + 0.0 * dr - 0.6 * rc }; };
  // (8) the repeated butts: s(t) oscillates (back off 4.5 m, charge in), the gait plants the hooves for any s(t); BOOM each period
  RAM.buttLoop = (t, t0, o) => { const T = o.period ?? 1.5, back = o.back ?? 4.5, k = Math.floor((t - t0) / T), f = (t - t0) / T - k;
    // f 0: impact; 0 .. 0.45 back off (eased), 0.45 .. 1 charge in (accelerating)
    const off = f < 0.45 ? back * sm(f / 0.45) : back * (1 - Math.pow((f - 0.45) / 0.55, 1.6));
    const tHit = t0 + (k + 1) * T, tPrev = t0 + k * T;
    const fwd = v3(-Math.sin(o.ry), 0, -Math.cos(o.ry));
    // s measured along the facing from a far start, so the footprints stay fixed while it rocks back and forth
    const s = 100 - off; const g = RAM.gait({ gait: off > 0.05 ? 'walk' : 'walk', from: o.strikeRoot.clone().addScaledVector(fwd, -100), ry: o.ry, s, ground: o.ground, G: { L: 3.2, h: 0.45, duty: 0.6 } });
    const near = Math.min(Math.abs(t - tHit), Math.abs(t - tPrev));
    const b = RAM.butt(1 - sm((near - 0.05) / 0.35)); const hl = RAM.HEADLOW;
    return { pose: { ...g, neck: [lerp(hl.neck[0], b.neck[0], 1 - sm(near / 0.4)), 0], head: [lerp(hl.head[0] - 0.2, b.head[0], 1 - sm(near / 0.4)), 0, 0], ear: 0.9, flare: 0.7, look: [0, 1] }, hits: [tPrev, tHit] }; };
  // stomp: the hoof rises (from its planted spot) and slams down onto `at` AT t0, then stays there
  RAM.stomp = (t, t0, o) => { const k = o.leg || 'FR', base = o.base || {}; const up = sm((t - t0 + 0.75) / 0.45), dn = sm((t - t0 + 0.18) / 0.18 * 0.999 + 0.0005);
    const legs = { ...(base.legs || {}) }; const from = (legs[k] && legs[k].at) ? legs[k].at.clone() : null;
    if (!from) return base; const top = from.clone().lerp(o.at, 0.5); top.y = Math.max(from.y, o.at.y) + 1.6;
    let at = from.clone().lerp(top, up); if (dn > 0) at = at.lerp(o.at, dn);
    legs[k] = { at, tip: -0.25 * up * (1 - dn) };
    return { ...base, legs, neck: [(base.neck ? base.neck[0] : 0.3) + 0.15 * up * (1 - dn) + 0.08 * dn, 0], head: [(base.head ? base.head[0] : 0.4) + 0.25 * up, 0, 0], pitch: (base.pitch || 0) - 0.05 * up * (1 - dn) }; };
  // skid to a stop: decelerating along the facing; the front hooves braced far forward, the hinds under the belly, all sliding
  const skidS = (tau, o) => { const D = o.dur ?? 1.2, v0 = o.v0 ?? 11, x = clamp(tau, 0, D); return v0 * (x - x * x / (2 * D)); };
  // the skid: braced (front hooves thrown 1.7 m ahead, hinds 1.1, sliding WITH the body: on purpose, sparks); once stopped (tau > dur)
  // each hoof is LIFTED and stepped back under its hip in turn (no sliding while stopped). o.endP: the stop point instead of from
  RAM.skidFrom = (o) => { const D = o.dur ?? 1.2, v0 = o.v0 ?? 11, fw = v3(-Math.sin(o.ry), 0, -Math.cos(o.ry)); return o.endP.clone().addScaledVector(fw, -v0 * D / 2); };
  RAM.skid = (t, t0, o) => { const tau = t - t0, s = skidS(tau, o), fw = v3(-Math.sin(o.ry), 0, -Math.cos(o.ry)), from = o.from || RAM.skidFrom(o), p = from.clone().addScaledVector(fw, s);
    const D = o.dur ?? 1.2, br = sm(tau / 0.3), q = Q(Y, o.ry), legs = {}; const DL = { FL: 0.0, FR: 0.3, BL: 0.5, BR: 0.75 };
    let rec = 0; for (const k of LEGK) { const hp = HIP[k]; const dz = k[0] === 'F' ? -1.7 : -1.1;
      const w = sm((tau - D - 0.05 - DL[k]) / 0.4); rec += w / 4;
      const A = v3(hp.x * (1 + 0.12 * br), 0, hp.z + dz * br).applyQuaternion(q).add(p), B = v3(hp.x, 0, hp.z).applyQuaternion(q).add(p);
      const g = A.lerp(B, w); g.y = groundAt(o, g.x, g.z) + 0.7 * Math.sin(PI * w); legs[k] = { at: g, tip: (k[0] === 'F' ? -0.35 * br : 0) * (1 - w) + 0.4 * Math.sin(PI * w) }; }
    const gF = groundAt(o, ...xzOf(p, q, -3.15)), gB = groundAt(o, ...xzOf(p, q, 3.35)); const pp = p.clone(); pp.y = (gF + gB) / 2; const b2 = br * (1 - rec);
    return { p: pp, ry: o.ry, legs, pitch: Math.atan2(gB - gF, 6.5) - 0.1 * b2, lift: -0.55 * b2, neck: [0.3 - 0.4 * b2, 0], head: [0.55 - 0.3 * b2, 0, 0], ear: 0.8 * b2, flare: 0.5, ground: o.ground, gy: o.gy, _s: s, _br: b2, _rec: rec }; };
  RAM.skidSoles = (tb, t0, o) => { const tau = tb - t0, s = skidS(tau, o), fw = v3(-Math.sin(o.ry), 0, -Math.cos(o.ry)), p = (o.from || RAM.skidFrom(o)).clone().addScaledVector(fw, s);
    const D = o.dur ?? 1.2, br = sm(tau / 0.3), q = Q(Y, o.ry), out = [];
    for (const k of ['FL', 'FR']) { const hp = HIP[k]; const g = v3(hp.x * (1 + 0.12 * br), 0, hp.z - 1.7 * br).applyQuaternion(q).add(p); g.y = groundAt(o, g.x, g.z); out.push(g.addScaledVector(fw, 0.5)); }
    const v = (o.v0 ?? 11) * Math.max(0, 1 - clamp(tau, 0, D) / D); return { soles: out, v, fw }; };
  // the spark pool: deterministic streaks thrown forward + up off the sliding hooves (pure in t)
  RAM.sparks = (t, t0, o) => { const n = o.n ?? 70, life = 0.42, D = (o.dur ?? 1.2) * 0.85;
    if (!SPK) { SPK = []; const g = new THREE.BoxGeometry(0.05, 0.05, 0.6); const m = new THREE.MeshBasicMaterial({ color: 0xffd27a, toneMapped: false, transparent: true, opacity: 0.95, depthWrite: false });
      const m2 = new THREE.MeshBasicMaterial({ color: 0xff8a2a, toneMapped: false, transparent: true, opacity: 0.9, depthWrite: false });
      for (let i = 0; i < 90; i++) { const s = new THREE.Mesh(g, i % 3 ? m : m2); s.name = 'ramSpark'; s.frustumCulled = false; s.visible = false; world.add(s); SPK.push(s); } }
    const hash = i => { const x = Math.sin(i * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };
    for (let i = 0; i < SPK.length; i++) { const s = SPK[i]; s.visible = false; if (i >= n || o.off) continue;
      const tb = t0 + 0.05 + (i / n) * D, a = t - tb; if (a < 0 || a > life) continue;
      const S = RAM.skidSoles(tb, t0, o); if (S.v < 2) continue; const src = S.soles[i % 2].clone().add(v3((hash(i) - 0.5) * 0.8, 0.05, (hash(i + 9) - 0.5) * 0.4));
      const side = v3(-S.fw.z, 0, S.fw.x); const vel = S.fw.clone().multiplyScalar(S.v * (0.6 + 0.6 * hash(i + 3))).addScaledVector(side, (hash(i + 5) - 0.5) * 7).add(v3(0, 2.5 + 4 * hash(i + 7), 0));
      const p = src.clone().addScaledVector(vel, a); p.y -= 4.9 * a * a; const gy = groundAt(o, p.x, p.z); if (p.y < gy + 0.03) p.y = gy + 0.03;
      const vv = vel.clone(); vv.y -= 9.8 * a; s.position.copy(p); s.lookAt(p.clone().add(vv)); const k = 1 - a / life; s.scale.set(1, 1, 0.4 + 1.2 * k); s.visible = true; } };
  RAM.sparksOff = () => { if (SPK) for (const s of SPK) s.visible = false; };
  // lie down (37): the body lowers to the ground, the legs FOLD under it (IK: forelegs knees forward, cannons tucked back under the
  // chest; hind hocks back, hooves forward under the belly); each hoof is lifted in an arc while it moves (no sliding).
  // o { p, ry, ground } (the standing root); u 0 stand .. 1 lying
  RAM.lie = (u, o = {}) => { const f = sm(u), q = Q(Y, o.ry || 0), legs = {};
    const T = { FL: [1.05, 1.25], FR: [1.05, 1.25], BL: [1.12, -1.55], BR: [1.12, -1.55] }, D = { FL: [0.0, 0.55], FR: [0.08, 0.6], BL: [0.4, 0.95], BR: [0.45, 1.0] };
    for (const k of LEGK) { const hp = HIP[k], w = sm((f - D[k][0]) / (D[k][1] - D[k][0]));
      const A = v3(hp.x, 0, hp.z).applyQuaternion(q).add(o.p || root.position), B = v3(hp.x * T[k][0], 0, hp.z + T[k][1]).applyQuaternion(q).add(o.p || root.position);
      const at = A.lerp(B, w); at.y = groundAt(o, at.x, at.z) + 0.9 * Math.sin(PI * w) * (1 - f * 0.5); legs[k] = { at, tip: 0.6 * Math.sin(PI * w) }; }
    return { ...RAM.CALM, bodyY: lerp(BODYY, 2.55, f), pitch: 0.02 * f, legs, lidAll: lerp(RAM.CALM.lidAll, 0.62, f), ear: 0.1, neck: [lerp(0.12, 0.35, f), 0], head: [lerp(0.18, 0.1, f), 0, 0] }; };
  // nose on a target: shift the root along the facing and tilt the head so the nose tip lands on `target`
  RAM.noseTo = (pose, target, o = {}) => { let P = { ...pose, head: [...(pose.head || [0, 0, 0])] }; const fw = v3(-Math.sin(P.ry || 0), 0, -Math.cos(P.ry || 0));
    for (let it = 0; it < 6; it++) { RAM.pose(P); const nt = RAM.noseTip(); // vertical: head pitch (bisection on the slope)
      const dy = target.y - nt.y; P.head[0] = clamp(P.head[0] - dy * 0.32, -0.7, 1.5); RAM.pose(P); const n2 = RAM.noseTip();
      const dh = target.clone().sub(n2).dot(fw); P.p = P.p.clone().addScaledVector(fw, dh); if (P.legs) { const L = {}; for (const [k, v] of Object.entries(P.legs)) L[k] = v.at ? { ...v, at: v.at.clone().addScaledVector(fw, dh) } : v; P.legs = L; } }
    return P; };

  // ================================================================================================================ measures
  RAM.box = () => new THREE.Box3().setFromObject(root);
  RAM.headC = () => N.Head.localToWorld(v3(0, -0.2, -1.2));
  RAM.noseTip = () => N.Head.localToWorld(NOSE.clone());
  RAM.foreheadC = () => N.Head.localToWorld(BROW.clone());
  RAM.hornTips = () => ['L', 'R'].map(S => N.horns[S].localToWorld(TIP[S].clone()));
  RAM.hoofP = k => N.legs[k].hoof.localToWorld(SOLE.clone());
  // min SAT separation of every ram mesh vs an OBB {c, ax[3], h[3]} (SET.partBox format), < 0 = overlap
  const meshObb = ms => { const g = ms.geometry; if (!g.boundingBox) g.computeBoundingBox(); const bb = g.boundingBox, c = bb.getCenter(v3()), h = bb.getSize(v3()).multiplyScalar(0.5);
    ms.updateMatrixWorld(true); const m = ms.matrixWorld, e = m.elements; const ax = [v3(e[0], e[1], e[2]), v3(e[4], e[5], e[6]), v3(e[8], e[9], e[10])];
    const hs = [h.x * ax[0].length(), h.y * ax[1].length(), h.z * ax[2].length()]; ax.forEach(a => a.normalize()); return { c: c.applyMatrix4(m), ax, h: hs }; };
  const satSep = (A, B) => { const axes = [...A.ax, ...B.ax]; for (const a of A.ax) for (const b of B.ax) { const c = v3().crossVectors(a, b); if (c.lengthSq() > 1e-8) axes.push(c.normalize()); }
    const d = B.c.clone().sub(A.c); let best = -Infinity; for (const L of axes) { const ra = A.h.reduce((s, h, i) => s + h * Math.abs(A.ax[i].dot(L)), 0), rb = B.h.reduce((s, h, i) => s + h * Math.abs(B.ax[i].dot(L)), 0);
      best = Math.max(best, Math.abs(d.dot(L)) - ra - rb); } return best; };
  RAM.obbClear = (B, under = root) => { let m = Infinity, at = ''; under.traverse(n => { if (!n.isMesh) return; for (let q = n; q; q = q.parent) if (!q.visible) return; const d = satSep(meshObb(n), B); if (d < m) { m = d; at = n.name; } }); return { m: +m.toFixed(3), at }; };
  RAM.reset();
  RAM.pose({ p: v3(0, -500, 0) }); { const b = RAM.box(); RAM.DIM = { h: +(b.max.y - b.min.y).toFixed(2), len: +(b.max.z - b.min.z).toFixed(2), w: +(b.max.x - b.min.x).toFixed(2) }; }
  RAM.reset();
  if (E.SET) E.SET.RAM24G = RAM;
  return RAM;
}
