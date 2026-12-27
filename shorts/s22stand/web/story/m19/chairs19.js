// s19 "Never Sit Down" - THE LIVING CHAIRS + THE BIG CHAIR, the RIG (web/story/m19/chairs19.js). CHAIRS part.
// Models: src/models/t19_chairs.py (the small chairs + the one shoe / work boot) and src/models/t19_bigchair.py (THE BIG CHAIR;
// also written as t19_big_chair.glb, the name town19.js places). Every chair GLB = 'Frame' + 'Lid' (the cushion = the mouth;
// ORIGIN = the hinge on the cushion's top-back edge; lid.rotation.x = -angle opens it, the front lifts, 70 deg = 1.22 rad wide).
// Everything below is a PURE FUNCTION of its arguments (story time t + word times from the shot, W(line, 'word')): nothing is
// remembered between frames. Rig instances are registered with sets.js home(ob, false): HIDDEN every frame unless a shot poses
// them (so a chair never leaks from one shot into the next). The Big Chair (SET.bigChair19, placed by town19) is rigged in place.
//
// LOCAL FRAME of every chair (three): origin = the ground centre under it, FRONT +Z, up +Y. yaw 0 = facing +Z; C.face(p, P) gives
// the yaw that turns its front toward P.
//
// C = SET.chairs19 (built by chairs19(E, ST); call after world19 so SET.bigChair19 / SET.gy exist)
//  C.KINDS                         kind -> glb: stool (red bakery stool), hero (MINT bakery stool), school, swing (porch swing),
//                                  armchair (red), kitchen (tall kitchen stool), couch, bench (park bench), highchair, dentist, bus
//  C.make(kind, o) -> R            a new instance (o.name, o.shadow). R.info = { seatTop, seat (local v3 of the cushion top centre),
//                                  hw, hd (half width / depth), hinge (local v3), rest: { q, y } (the flipped rest), sag }
//  R.pose(o)                       o (all optional): p (world v3 on the floor; y = the floor height), yaw, lid (0 shut .. 1 = 70 deg;
//                                  > 1 allowed to 1.25), lidFixed (true: the LID stays put and the FRAME opens about the hinge = a
//                                  flipped chair biting at the sky, line 28), squash (+1 = GULP squash: y x0.88, xz x1.07; -1 = the
//                                  burp swell), rock (rad, side-to-side about the lower foot edge), pitch (rad, + = forward about the
//                                  front feet, - = back about the back feet), hop (m), flip (0 upright .. 1 = the flipped rest pose,
//                                  the lift keeps it above the floor all the way), lift (m, an extra arc lift while flipping),
//                                  shiver (0..1, 12 Hz, needs t), t, visible, swing extras: hang (1 hung on its chains .. 0 sitting on
//                                  the boards), unhookL / unhookR (0..1: that chain unhooked and lying), chainA (rad, the hung swing
//                                  swinging), about: { pivot, axis, angle } (a world rotation applied last: cast19 SET.flipSpin's
//                                  return value turns the chair in Mia's hands), chains (the bus seat's floor chains on).
//                                  Returns { seat: world v3 of the cushion top centre, mouth: world v3 (the pan centre), lidEdge:
//                                  world v3 of the lid's front edge (keep a body clear of it) }.
//  R.seatW(o)                      world v3 of the cushion top centre for pose o (where a butt lands)
//  ---- motion helpers -> pose fields (spread them into R.pose: R.pose({ ...C.creep(t, ...), ...C.gulp(t, ...) }))
//  C.creep(t, { path: [world v3], t0, t1, at (world v3: the most tired one), step (0.42 s per shove), rockA (0.05), yaw })
//                                  -> { p, yaw, rock, hop, moving, scrape (0..1, the SCRAPE envelope for the sound part) }
//                                  the slow SCRAPE: shove - pause - shove, rocking from one side's feet to the other's, the front
//                                  always turning toward `at`. Before t0 at path[0], after t1 at the end, still.
//  C.waddle(t, { path, t0, t1, at? }) a FULL chair walking (faster, bigger rock + hop; faces along the path unless `at`)
//  C.slide(t, { from, to, t0, dur (0.55), at, yaw })  the quick slide behind someone's knees: ease-out + 3 cm overshoot + settle
//  C.gulp(t, tSnap, { touch, tease, tease0, quiver }) -> { lid, squash, hop, gone }  THE GULP RULE: only a tease crack while the
//                                  victim is above the seat; at `touch` (the butt meets the cushion; default tSnap - 0.45) the victim
//                                  is GONE (hide them: nobody is ever drawn inside a chair), the mouth flaps wide open with nobody in
//                                  it, gapes, then SNAPS SHUT in 0.15 s ending ON tSnap (the GULP word): squash, swallow hop, rebound
//  C.burp(t, t0) -> { lid, squash } the tiny lid pop (+ C.puff(p, t0, t): a puff via SET.puff19)
//  C.flip(t, t0, { dur (0.5), back (time of the flip back), lift (0.35) }) -> { flip, lift, shiver, squash }  Mia's two-handed
//                                  spin; LIMP after (a 1-frame settle squash = the soft deflating creak); flipped back at `back`: it
//                                  SHIVERS awake (0.5 s)
//  C.limp(t, t0) -> { lid }        a flipped chair's lid sagging (only kinds with sag > 0: the school / kitchen chairs)
//  C.skyBite(t, t0, { n (3), period (0.5) }) -> { lid, lidFixed }  a flipped chair's mouth opening and closing on nothing (28)
//  C.climb(t, { big (C.big), t0, side (+1 / -1: which arm), k (time scale, 1 = 6.3 s) }) -> { p, yaw, pitch, lid, bigLid, phase }
//                                  a FULL chair empties into the Big Chair: hops onto a front foot, onto the arm, shuffles back,
//                                  turns to the seat, tips its mouth into the pit (the Big Chair's lid gapes), rights itself, the
//                                  Big Chair's lid snaps (C.climbTimes(t0, k).snap; BURP just after: .burp), climbs back down.
//  C.climbTimes(t0, k) -> { start, foot, arm, tip, snap, burp, down, end }
//  C.swingDrop(t, t0) -> { hang, unhookL, unhookR, rock }  line 16: the left chain unhooks (the swing tilts), the right one,
//                                  it lands on the boards (then creep it: C.creep, with hang 0)
//  ---- the circle (lines 23-25, 30)
//  C.ringSlots(kinds, { rIn (1.5), gap (0.25), a0 }) -> [{ kind, a, r, i }]  layers of chairs round a centre without overlaps
//                                  (the inner ring at rIn + depth / 2, more rings outward)
//  C.ringPose(t, slot, { center, keys: [{ t, d }] }) -> { p, yaw, rock, hop, moving, scrape }  every ring at r + d(t): d steps from
//                                  key to key with a SCRAPE shove (0.5 s) at each key time; the front faces the centre
//  ---- props
//  C.shoe(kind 'sneaker' | 'boot') -> S   S.pose({ p (floor), yaw, roll, pitch, visible }) the ONE SHOE
//  C.drop(t, t0, { from (world v3: the seam), to (world v3 on the floor), h (0.5), dur (0.45), yaw }) -> { p, yaw, roll, pitch,
//                                  visible }  the shoe pops out of the seam, arcs, bounces twice, settles upright (pure)
//  C.arc(t, t0, { from, to, h (3), dur (1.0), spin (1.5 turns), bounces (2) }) -> { p, ang, landed, u, visible }  a pinata arc
//                                  (shoes, coins, the trumpet, R6s: the cast part tumbles an R6 by `ang` along it)
//  ---- THE BIG CHAIR: C.big (rigs SET.bigChair19 in place: same node names as the design block-in)
//  C.big.pose(o)                   o: lid (0..1.25), eyes (0 flush .. 1 popped 0.28), glint (0..1: the star glint on both eyes),
//                                  breathe (the snore: 0..1 amplitude, needs t), lump: { x, z, h } (a lump moving under the cushion:
//                                  x, z in -1..1 of the cushion, h height m), lean (0..1 = 0.62 rad forward on the front feet +
//                                  1.4 m slide toward the trap), tip (0..1 the 180-degree roll over its left arm onto its back +
//                                  settle, rolling about its contact points: THOOM at 1), shake (0..1 jitter, needs t), toot (0..1
//                                  the trumpet in the seam wobbles), hide: ['Trumpet', 'SeamShoe', ...] (flown out), t
//                                  -> { mouth: world v3 (the pit opening centre), foot: { FL, FR, BL, BR } world v3 (the leg grips) }
//  C.big.snore(t) -> { breathe }    C.big.eyes(t, tOpen) -> { eyes, glint } (pop with an overshoot + the glint at tOpen + 0.12)
//  C.big.leanT(t, t0, dur (1.6)) -> { lean, lid }   C.big.tipT(t, t0, tThoom) -> { tip, shake }   (u eased like a fall: the town
//                                  pulls, it creaks over, falls, THOOM exactly at tThoom, a bounce + settle)
//  C.big.cough(t, t0, { n (3), period (0.45) }) -> { lid, shake }  upside down: the cushion flaps open downward, coughing
//  C.big.prop(name) -> { ob, pose({ p, ang, axis }) }  a flying copy of a seam thing ('Trumpet', 'SeamShoe', 'SeamBoot',
//                                  'Mailbag'; centred on its middle) for the cough-up arcs (hide the original: pose({ hide: [...] }))
//  C.big.burp(t, t0) -> { lid, lump }  the BURP: the lid pops, a lump runs back under the cushion
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { home } from '../sets.js';

export const C19_KINDS = { stool: 't19_stool_bakery', hero: 't19_stool_hero', school: 't19_school_chair', swing: 't19_porch_swing', armchair: 't19_armchair',
  kitchen: 't19_kitchen_stool', couch: 't19_couch', bench: 't19_bench', highchair: 't19_highchair', dentist: 't19_dentist', bus: 't19_bus_seat' };
export const C19_OWN = [...Object.values(C19_KINDS), 't19_gulp_shoe', 't19_gulp_boot', 't19_bigchair'];
const LOADED = {};
await Promise.all(C19_OWN.map(async n => { try { LOADED[n] = await new GLTFLoader().loadAsync(new URL(`../../../assets/${n}.glb`, import.meta.url).href); } catch (e) { console.warn('chairs19: no ' + n); } }));

export function chairs19(E, ST = {}) {
  const { THREE, PI, v3, world, SET } = E;
  for (const [k, v] of Object.entries(LOADED)) if (!E.G[k]) E.G[k] = v;
  if (SET.chairs19) return SET.chairs19;
  const C = SET.chairs19 = { KINDS: C19_KINDS };
  const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
  const sm = (a, b, x) => { const u = clamp((x - a) / (b - a)); return u * u * (3 - 2 * u); };
  const eio = u => (u = clamp(u), u < 0.5 ? 4 * u * u * u : 1 - Math.pow(-2 * u + 2, 3) / 2);
  const eout = u => 1 - Math.pow(1 - clamp(u), 3);
  const lerp = (a, b, u) => a + (b - a) * u;
  const ang = (a) => Math.atan2(Math.sin(a), Math.cos(a));
  const gy = (x, z) => (SET.gy ? SET.gy(x, z) : 0);
  const LIDMAX = 1.22;
  const X = v3(1, 0, 0), Y = v3(0, 1, 0), Z = v3(0, 0, 1);
  C.face = (p, P) => Math.atan2(P.x - p.x, P.z - p.z);
  C.ground = gy;
  // the chairs keep their colour (the world desat would grey the mint stool / the red velvet)
  for (const n of C19_OWN) { const g = E.G[n]; if (!g) continue; g.scene.traverse(o => { if (o.isMesh && SET.desat) SET.desat[o.material.name] = 0.97; }); }

  // ------------------------------------------------------------------------------------------------ shape analysis (once per kind)
  const INFO = {};
  const pts = (root, skip = /^(Hoard|Chains|Hook[LR]|Chain[LR])$/) => {     // model-space vertex samples (Frame + Lid + extras)
    root.updateMatrixWorld(true); const inv = new THREE.Matrix4().copy(root.matrixWorld).invert(), P = [], q = v3(0, 0, 0);
    root.traverse(n => { if (!n.isMesh) return; let a = n; while (a && a !== root) { if (skip.test(a.name)) return; a = a.parent; }
      const pos = n.geometry.attributes.position, M = new THREE.Matrix4().multiplyMatrices(inv, n.matrixWorld), st = Math.max(1, Math.floor(pos.count / 3000));
      for (let i = 0; i < pos.count; i += st) { q.fromBufferAttribute(pos, i).applyMatrix4(M); P.push([q.x, q.y, q.z]); } });
    return P; };
  const lowest = (P, q, pv = v3(0, 0, 0)) => { let lo = 1e9; for (const k of P) { pv.set(k[0], k[1], k[2]).applyQuaternion(q); if (pv.y < lo) lo = pv.y; } return lo; };
  // the flipped REST: a turn of PI about `axis`, then roll downhill about X and Z until the centre of mass is lowest (a real
  // chair turned over: stools land on their cushion, the school chair on its back top + seat front ...)
  const restOf = (P, axis = X) => {
    const com = [0, 0, 0]; for (const k of P) { com[0] += k[0]; com[1] += k[1]; com[2] += k[2]; } com.forEach((c, i) => com[i] = c / P.length);
    const q0 = new THREE.Quaternion().setFromAxisAngle(axis, PI), qa = new THREE.Quaternion(), qb = new THREE.Quaternion(), qq = new THREE.Quaternion(), c = v3(0, 0, 0);
    const h = (a, b) => { qa.setFromAxisAngle(X, a); qb.setFromAxisAngle(Z, b); qq.copy(qa).multiply(qb).multiply(q0); const lo = lowest(P, qq); c.set(...com).applyQuaternion(qq); return c.y - lo; };
    let a = 0, b = 0, best = h(0, 0); const st = 0.01;
    for (let pass = 0; pass < 3; pass++) for (const which of [0, 1]) for (const d of [1, -1]) {
      for (let n = 0; n < 160; n++) { const na = which ? a : a + d * st, nb = which ? b + d * st : b, hh = h(na, nb); if (hh > best - 1e-6) break; a = na; b = nb; best = hh; } }
    qa.setFromAxisAngle(X, a); qb.setFromAxisAngle(Z, b); const q = new THREE.Quaternion().copy(qa).multiply(qb).multiply(q0);
    return { q, y: -lowest(P, q), com: v3(...com) }; };
  function info(kind) {
    if (INFO[kind]) return INFO[kind];
    const g = E.G[C19_KINDS[kind]]; if (!g) return null;
    const root = g.scene, lid = root.getObjectByName('Lid'), P = pts(root);
    const bb = new THREE.Box3(); for (const k of P) bb.expandByPoint(v3(...k));
    const lb = new THREE.Box3().setFromObject(lid); root.updateMatrixWorld(true);
    const hinge = lid.position.clone();
    const I = INFO[kind] = { P, bb, hw: Math.max(-bb.min.x, bb.max.x), hd: Math.max(-bb.min.z, bb.max.z), seatTop: lb.max.y, seat: v3((lb.min.x + lb.max.x) / 2, lb.max.y, (lb.min.z + lb.max.z) / 2),
      mouth: v3((lb.min.x + lb.max.x) / 2, hinge.y - 0.08, (lb.min.z + lb.max.z) / 2), hinge, rest: restOf(P, X), sag: kind === 'school' || kind === 'kitchen' || kind === 'highchair' ? 0.35 : 0 };
    return I; }
  C.info = info;

  // ------------------------------------------------------------------------------------------------ instances
  const _m = new THREE.Matrix4(), _a = new THREE.Matrix4(), _q = new THREE.Quaternion(), _q2 = new THREE.Quaternion(), _v = v3(0, 0, 0), _s = v3(1, 1, 1);
  const pivotRot = (M, axis, a, piv) => { if (!a) return M; _a.makeTranslation(piv.x, piv.y, piv.z); M.multiply(_a); _a.makeRotationAxis(axis, a); M.multiply(_a); _a.makeTranslation(-piv.x, -piv.y, -piv.z); return M.multiply(_a); };
  C.make = (kind, o = {}) => {
    const I = info(kind), g = E.G[C19_KINDS[kind]]; if (!I) return null;
    const G = g.scene.clone(true); G.name = o.name || 'Chair19_' + kind;
    G.traverse(n => { if (n.isMesh) { n.castShadow = o.shadow ?? true; n.receiveShadow = true; } });
    world.add(G); G.visible = false; home(G, false);
    const N = {}; for (const n of ['Frame', 'Lid', 'ChainL', 'ChainR', 'HookL', 'HookR', 'Chains']) N[n] = G.getObjectByName(n);
    const REST = new Map(); G.traverse(n => REST.set(n, { p: n.position.clone(), q: n.quaternion.clone(), s: n.scale.clone() }));
    const rest = n => { if (!n) return; const r = REST.get(n); n.position.copy(r.p); n.quaternion.copy(r.q); n.scale.copy(r.s); n.visible = true; };
    if (N.Chains) N.Chains.visible = false;
    if (kind === 'swing' && N.ChainR) R0.copy(N.ChainR.position);     // the right hook (the one-chain tilt turns about it)
    const R = { kind, G, N, info: I };
    // the flip rotation as axis-angle (a defined spin direction from upright to the rest)
    const fa = new THREE.Quaternion().copy(I.rest.q); if (fa.w < 0) { fa.x = -fa.x; fa.y = -fa.y; fa.z = -fa.z; fa.w = -fa.w; }
    const fAng = 2 * Math.acos(clamp(fa.w, -1, 1)), fAx = v3(fa.x, fa.y, fa.z).normalize();
    R.matrix = (p0) => {
      const p = p0.p || v3(0, 0, 0), yaw = p0.yaw || 0, t = p0.t || 0;
      let rock = p0.rock || 0, pitch = p0.pitch || 0, yw = yaw;
      if (p0.shiver) { const k = p0.shiver; rock += 0.045 * k * Math.sin(2 * PI * 12 * t); yw += 0.03 * k * Math.sin(2 * PI * 9.3 * t + 1); pitch += 0.025 * k * Math.sin(2 * PI * 13.7 * t + 2); }
      _m.makeTranslation(p.x, p.y + (p0.hop || 0), p.z); _a.makeRotationY(yw); _m.multiply(_a);
      pivotRot(_m, Z, -rock, _v.set(rock > 0 ? I.hw * 0.9 : -I.hw * 0.9, 0, 0));      // rock > 0: lifts the -X side (rolls onto +X feet)
      pivotRot(_m, X, pitch, _v.set(0, 0, pitch > 0 ? I.hd * 0.9 : -I.hd * 0.9));
      if (p0.roll) pivotRot(_m, Z, p0.roll, _v.set(p0.rollX ?? 0, p0.rollY ?? 0, 0));             // a roll about a chosen pivot line (the swing's tilt)
      const f = clamp(p0.flip || 0);
      if (f > 0) { _q.setFromAxisAngle(fAx, fAng * f); const lo = lowest(I.P, _q), up = -lo + (p0.lift || 0) * Math.sin(PI * f);
        _a.makeTranslation(0, up, 0); _m.multiply(_a); _a.makeRotationFromQuaternion(_q); _m.multiply(_a); }
      const sq = p0.squash || 0; if (sq) { _a.makeScale(1 + 0.07 * sq, 1 - 0.12 * sq, 1 + 0.07 * sq); _m.multiply(_a); }
      if (p0.about && p0.about.angle) { const b = p0.about, w = new THREE.Matrix4(); w.makeTranslation(b.pivot.x, b.pivot.y, b.pivot.z);
        _a.makeRotationAxis(b.axis.clone().normalize(), b.angle); w.multiply(_a); _a.makeTranslation(-b.pivot.x, -b.pivot.y, -b.pivot.z); w.multiply(_a); _m.premultiply(w); }
      return _m; };
    R.pose = (p0 = {}) => {
      G.visible = p0.visible ?? true;
      R.matrix(p0).decompose(G.position, G.quaternion, G.scale);
      for (const n of Object.values(N)) rest(n);
      if (N.Chains) N.Chains.visible = !!p0.chains;
      const a = LIDMAX * clamp(p0.lid || 0, 0, 1.25);
      if (p0.lidFixed && N.Frame) {      // the frame opens about the hinge, the lid stays (a flipped chair biting the sky)
        const h = I.hinge; N.Frame.position.sub(h).applyAxisAngle(X, a).add(h); N.Frame.quaternion.premultiply(_q2.setFromAxisAngle(X, a)); }
      else if (N.Lid) N.Lid.rotateX(-a);
      if (kind === 'swing') swingPose(R, p0);
      G.updateMatrixWorld(true);
      const lidEdge = N.Lid ? v3(0, 0, 2 * (I.seat.z - I.hinge.z)).applyMatrix4(N.Lid.matrixWorld) : null;   // the lid's front edge (clearance checks)
      return { seat: R.seatW(p0), mouth: I.mouth.clone().applyMatrix4(R.matrix(p0)), lidEdge }; };
    R.seatW = p0 => I.seat.clone().applyMatrix4(R.matrix(p0));
    return R; };

  // the porch swing: hung (chains from the ceiling hooks) or sitting on the boards with the chains lying behind it
  function swingPose(R, o) {
    const N = R.N, hang = o.hang ?? 1, I = R.info;
    if (o.chainA && hang > 0.99) for (const c of [N.ChainL, N.ChainR]) c && c.rotateX(o.chainA);
    // hang 1 .. 0: the whole model drops 0.56 to the boards (the seat box bottom), each unhooked chain drops / lies back from the arm
    for (const [c, u] of [[N.ChainL, o.unhookL ?? (1 - hang)], [N.ChainR, o.unhookR ?? (1 - hang)]]) { if (!c || !u) continue;
      const piv = v3(c.position.x, 1.15, 0.0);           // the line through the arm's two chain eyes (local)
      // the free end (the hook end, L above the eyes) falls back until it rests on the boards (the floor is at local y = -hop)
      const ro = o.roll || 0, ex = c.position.x - (o.rollX ?? 0), ey = 1.15 - (o.rollY ?? 0), eyeH = (o.rollY ?? 0) + ex * Math.sin(ro) + ey * Math.cos(ro) - 1.15;   // the eye's drop from the tilt
      const L = Math.max(0.5, c.position.y - 1.15), fl = -(o.hop || 0) - eyeH + 0.04, th = Math.acos(clamp((fl - 1.15) / L, -1, 1)) * eio(u);
      c.position.sub(piv).applyAxisAngle(X, -th).add(piv); c.quaternion.premultiply(_q2.setFromAxisAngle(X, -th)); }
    for (const h of [N.HookL, N.HookR]) if (h) h.visible = hang > 0.5;   // the eye bolts stay in the ceiling (hidden once it is down: the lens never sees the ceiling then)
  }
  const R0 = v3(0.95, 3.1, 0);   // the right chain's hook (local): the swing hanging from one chain turns about it
  C.swingDrop = (t, t0) => { const uL = sm(t0, t0 + 0.35, t), uR = sm(t0 + 0.45, t0 + 0.8, t);
    // the left chain lets go: the swing hangs from the right chain and tilts (its -X end drops toward the boards); then the right
    // one: it lands flat on the boards (the model drops 0.56: the seat box bottom on the deck)
    return { unhookL: uL, unhookR: uR, hang: 1 - uR, roll: 0.26 * uL * (1 - eio(uR)), rollX: R0.x, rollY: R0.y, hop: -0.56 * eio(uR) }; };

  // ------------------------------------------------------------------------------------------------ motion helpers
  const pathAt = (path, u) => { const L = [0]; for (let i = 1; i < path.length; i++) L.push(L[i - 1] + path[i].distanceTo(path[i - 1]));
    const s = clamp(u) * L[L.length - 1]; let i = 1; while (i < path.length - 1 && L[i] < s) i++;
    const k = (s - L[i - 1]) / Math.max(1e-6, L[i] - L[i - 1]); const p = path[i - 1].clone().lerp(path[i], clamp(k));
    return { p, dir: path[i].clone().sub(path[i - 1]).normalize(), len: L[L.length - 1] }; };
  C.creep = (t, o) => {
    const { path, t0, t1 } = o, step = o.step ?? 0.42, A = o.rockA ?? 0.05, dur = Math.max(0.01, t1 - t0);
    const n = Math.max(1, Math.round(dur / step)), x = clamp((t - t0) / dur) * n, k = Math.min(n - 1, Math.floor(x)), f = x - k;
    const mv = clamp(f / 0.62), inMove = t > t0 && t < t1 && f < 0.62;
    const u = (k + eio(mv)) / n, at = pathAt(path, u);
    const p = at.p; p.y = path[0].y !== undefined && o.keepY ? lerp(path[0].y, path[path.length - 1].y, u) : gy(p.x, p.z);
    const side = k % 2 ? 1 : -1, bump = inMove ? Math.sin(PI * mv) : 0;
    const yaw = o.yaw ?? (o.at ? C.face(p, o.at) : Math.atan2(at.dir.x, at.dir.z));
    return { p, yaw: yaw + (o.yawWob ?? 0.04) * side * bump, rock: A * side * bump, hop: 0.012 * bump, moving: inMove, scrape: bump }; };
  C.waddle = (t, o) => C.creep(t, { step: 0.3, rockA: 0.11, yawWob: 0.08, ...o });
  C.slide = (t, o) => { const dur = o.dur ?? 0.55, u = clamp((t - o.t0) / dur);
    const e = eout(u) + 0.06 * Math.sin(PI * clamp((t - o.t0 - dur) / 0.25)) * (t > o.t0 + dur ? 1 : 0) * 0.5;
    const p = o.from.clone().lerp(o.to, e); p.y = gy(p.x, p.z);
    const yaw = o.yaw ?? (o.at ? C.face(p, o.at) : C.face(o.from, o.to));
    const acc = t > o.t0 && t < o.t0 + dur ? Math.sin(PI * u) : 0;
    return { p, yaw, pitch: -0.05 * acc, rock: 0.02 * Math.sin(PI * 2 * u) * acc, moving: acc > 0.05, scrape: acc }; };
  C.gulp = (t, tSnap, o = {}) => {
    // the GULP RULE: the lid may only TEASE (a crack, o.tease 0.1) while the victim is still above the seat; the frame the butt
    // meets the cushion (o.touch, default tSnap - 0.45) the victim is GONE (gone: true -> hide them) and the mouth flaps wide open
    // (0.12 s) with nobody in it, gapes (quivering), then SNAPS SHUT in 0.15 s ending exactly ON tSnap (the GULP word): squash,
    // a little swallow hop, a 6 % rebound. Nobody is ever drawn inside a chair: hide the victim from `gone`.
    const touch = o.touch ?? tSnap - 0.45, t0 = o.tease0 ?? touch - 1.0, tz = o.tease ?? 0.1, q = o.quiver ?? 0.04;
    let lid = 0;
    if (t >= t0 && t < touch) lid = tz * sm(t0, t0 + 0.4, t) * (1 + 0.5 * Math.sin(2 * PI * 3 * t));
    else if (t >= touch && t < tSnap - 0.15) lid = lerp(tz, 1, eout((t - touch) / 0.12)) * (1 + q * Math.sin(2 * PI * 7 * t));
    else if (t >= tSnap - 0.15 && t < tSnap) lid = (touch > tSnap - 0.15 ? 1 : 1) * (1 - Math.pow((t - (tSnap - 0.15)) / 0.15, 2));
    else if (t >= tSnap) lid = 0.06 * Math.max(0, Math.sin(PI * (t - tSnap) / 0.18)) * Math.exp(-(t - tSnap) / 0.2);
    const d = t - tSnap, squash = d >= 0 ? Math.exp(-d / 0.11) * Math.cos(2 * PI * d / 0.32) : 0;
    return { lid, squash, hop: d > 0.08 && d < 0.3 ? 0.05 * Math.sin(PI * (d - 0.08) / 0.22) : 0, gone: t >= touch }; };
  C.burp = (t, t0) => { const d = t - t0, k = d > 0 && d < 0.3 ? Math.sin(PI * d / 0.3) : 0; return { lid: 0.12 * k, squash: -0.4 * k }; };
  C.puff = (p, t0, t) => { if (SET.puff19) SET.puff19(p, t0, t); };
  C.flip = (t, t0, o = {}) => {
    const dur = o.dur ?? 0.5, back = o.back ?? Infinity;
    let f = eio((t - t0) / dur); if (t > back) f = 1 - eio((t - back) / dur);
    const land = t - t0 - dur, unl = t - back - dur;
    const squash = land > 0 && land < 0.35 && t < back ? 0.12 * Math.sin(PI * land / 0.35) : 0;      // the soft deflating settle
    const shiver = unl > 0 && unl < 0.55 ? 1 - unl / 0.55 : 0;
    return { flip: f, lift: o.lift ?? 0.35, shiver, squash }; };
  C.limp = (t, t0, kind) => ({ lid: (INFO[kind] ? INFO[kind].sag : 0) * sm(t0, t0 + 0.6, t) });
  C.skyBite = (t, t0, o = {}) => { const n = o.n ?? 3, per = o.period ?? 0.5, d = t - t0;
    const lid = d > 0 && d < n * per ? 0.75 * Math.pow(Math.sin(PI * (d % per) / per), 2) : 0; return { lid, lidFixed: true }; };

  // ------------------------------------------------------------------------------------------------ the circle
  C.ringSlots = (kinds, o = {}) => {
    // rings of chairs, every chair's FRONT edge on its ring's inner radius (so none pokes in past it), side by side with `gap`;
    // a ring that is full starts the next one outside it (inner = this ring's inner + its deepest chair + gap)
    const gap = o.gap ?? 0.25, out = []; let inner = o.rIn ?? 1.5, used = 0, row = [], deep = 0, layer = 0;
    const flush = () => { if (!row.length) return; const spare = (2 * PI - used) / row.length; let a = (o.a0 ?? 0) + layer * 0.37;
      for (const s of row) { a += (s.da + spare) / 2; s.a = a; a += (s.da + spare) / 2; out.push(s); } row = []; used = 0; };
    for (const [i, kind] of kinds.entries()) { const I = info(kind); if (!I) continue;
      let da = 2 * Math.atan((I.hw + gap / 2) / inner);
      if (used + da > 2 * PI) { flush(); layer++; inner += deep + gap; deep = 0; da = 2 * Math.atan((I.hw + gap / 2) / inner); }
      row.push({ kind, i, r: inner + I.hd, inner, da, layer }); used += da; deep = Math.max(deep, 2 * I.hd); }
    flush(); return out; };
  C.ringPose = (t, s, o) => {
    const keys = o.keys; let d = keys[0].d, mv = 0, kk = 0;
    for (let j = 1; j < keys.length; j++) { const u = clamp((t - keys[j].t) / 0.5); d = lerp(d, keys[j].d, eio(u)); if (u > 0 && u < 1) { mv = Math.sin(PI * u); kk = j; } }
    const r = s.r + d, p = v3(o.center.x + Math.sin(s.a) * r, 0, o.center.z + Math.cos(s.a) * r); p.y = gy(p.x, p.z);
    const side = (kk + s.i) % 2 ? 1 : -1;
    return { p, yaw: C.face(p, o.center) + 0.05 * side * mv, rock: 0.05 * side * mv, hop: 0.01 * mv, moving: mv > 0.05, scrape: mv }; };

  // ------------------------------------------------------------------------------------------------ the climb into the Big Chair
  const CLIMB = [['foot', 0.5], ['arm', 0.62], ['back', 0.8], ['turn', 0.35], ['tip', 0.45], ['hold', 0.55], ['untip', 0.4], ['turnb', 0.3], ['fwd', 0.6], ['down1', 0.5], ['down2', 0.5]];
  C.climbTimes = (t0, k = 1) => { const T = { start: t0 }; let a = t0; for (const [n, d] of CLIMB) { a += d * k; T[n] = a; } T.snap = T.untip + 0.12 * k; T.burp = T.snap + 0.25; T.end = a; return T; };
  C.climb = (t, o) => {
    const B = o.big || C.big, k = o.k ?? 1, sx = o.side ?? 1, T = C.climbTimes(o.t0, k);
    const S0 = v3(sx * 2.65, 0, 3.7), F = v3(sx * 2.65, 0.85, 2.25), A1 = v3(sx * 2.7, 3.7, 2.2), A2 = v3(sx * 2.7, 3.7, 0.3), S1 = v3(sx * 2.65, 0, 3.95);
    const hopP = (a, b, u, h) => { const p = a.clone().lerp(b, eio(u)); p.y += h * Math.sin(PI * clamp(u)); return p; };
    const seg = (n0, n1) => clamp((t - T[n0]) / (T[n1] - T[n0]));
    let p, yaw = PI, pitch = 0, lid = 0, bigLid = 0, phase;
    if (t < T.foot) { phase = 'foot'; p = hopP(S0, F, seg('start', 'foot'), 0.55); }
    else if (t < T.arm) { phase = 'arm'; p = hopP(F, A1, seg('foot', 'arm'), 0.7); }
    else if (t < T.back) { phase = 'back'; const u = seg('arm', 'back'), n = 3, x = u * n, kk = Math.min(n - 1, Math.floor(x)), f = x - kk; p = A1.clone().lerp(A2, (kk + eio(clamp(f / 0.7))) / n); }
    else if (t < T.turn) { phase = 'turn'; p = A2.clone(); yaw = lerp(PI, PI + sx * PI / 2, eio(seg('back', 'turn'))); }
    else if (t < T.untip) { phase = t < T.tip ? 'tip' : t < T.hold ? 'hold' : 'untip'; p = A2.clone(); yaw = PI + sx * PI / 2;
      pitch = 1.9 * (t < T.hold ? eio(seg('turn', 'tip')) : 1 - eio(seg('hold', 'untip'))); lid = clamp(pitch / 1.2); }
    else if (t < T.turnb) { phase = 'turnb'; p = A2.clone(); yaw = lerp(PI + sx * PI / 2, sx > 0 ? 2 * PI : 0, eio(seg('untip', 'turnb'))); }
    else if (t < T.fwd) { phase = 'fwd'; yaw = 0; const u = seg('turnb', 'fwd'); p = A2.clone().lerp(A1, eio(u)); }
    else if (t < T.down1) { phase = 'down1'; yaw = 0; p = hopP(A1, F, seg('fwd', 'down1'), 0.35); }
    else { phase = 'down2'; yaw = 0; p = hopP(F, S1, seg('down1', 'down2'), 0.3); }
    // the Big Chair's lid gapes while the chair shuffles back + tips, snaps 0.12 after it rights itself
    if (t > T.arm && t < T.snap) bigLid = t < T.snap - 0.15 ? sm(T.arm, T.turn, t) : 1 - Math.pow((t - (T.snap - 0.15)) / 0.15, 2);
    const M = B.baseMatrix(), wp = p.clone().applyMatrix4(M);
    return { p: wp, yaw: yaw + B.baseYaw, pitch, lid, bigLid, phase, T }; };

  // ------------------------------------------------------------------------------------------------ props: the one shoe, arcs
  C.shoe = (kind = 'sneaker') => { const g = E.G[kind === 'boot' ? 't19_gulp_boot' : 't19_gulp_shoe']; const ob = g.scene.clone(true);
    ob.traverse(n => { if (n.isMesh) { n.castShadow = true; n.receiveShadow = true; } }); world.add(ob); ob.visible = false; home(ob, false);
    return { ob, pose(o = {}) { ob.visible = o.visible ?? true; if (!ob.visible) return; ob.position.copy(o.p); ob.rotation.set(o.pitch || 0, o.yaw || 0, o.roll || 0, 'YXZ'); } }; };
  C.drop = (t, t0, o) => {
    const dur = o.dur ?? 0.45, h = o.h ?? 0.5, d = t - t0; if (d < 0) return { visible: false };
    const u = clamp(d / dur), p = o.from.clone().lerp(o.to, u); p.y = lerp(o.from.y, o.to.y, u) + h * 4 * u * (1 - u) * (o.from.y >= o.to.y ? 1 : 1);
    let roll = (1 - eout(u)) * 2 * PI * (o.spin ?? 1), pitch = 0.5 * (1 - u);
    if (d > dur) { const b = d - dur; const bb = [[0.22, 0.1], [0.14, 0.035]]; let tt = b;           // two bounces then still
      for (const [bd, bh] of bb) { if (tt < bd) { p.y += bh * Math.sin(PI * tt / bd); roll = 0.25 * Math.sin(PI * tt / bd); break; } tt -= bd; }
      if (tt >= 0.36) roll = 0; pitch = 0; p.copy(o.to); if (b < 0.36) { const bb2 = bb[b < 0.22 ? 0 : 1]; p.y = o.to.y + (b < 0.22 ? bb[0][1] * Math.sin(PI * b / 0.22) : bb[1][1] * Math.sin(PI * (b - 0.22) / 0.14)); } }
    return { p, yaw: (o.yaw ?? 0) + 0.6 * (1 - eout(u)), roll, pitch, visible: true }; };
  C.arc = (t, t0, o) => {
    const dur = o.dur ?? 1.0, h = o.h ?? 3, d = t - t0; if (d < 0) return { visible: false, u: 0 };
    const u = clamp(d / dur), p = o.from.clone().lerp(o.to, u); p.y = lerp(o.from.y, o.to.y, u) + h * 4 * u * (1 - u);
    let a = (o.spin ?? 1.5) * 2 * PI * eout(u), landed = d >= dur;
    if (landed) { let b = d - dur, hb = h * 0.12, bd = dur * 0.3; for (let n = 0; n < (o.bounces ?? 2) && b > 0; n++) { if (b < bd) { p.y += hb * Math.sin(PI * b / bd); break; } b -= bd; hb *= 0.35; bd *= 0.6; } a = (o.spin ?? 1.5) * 2 * PI; }
    return { p, ang: a, landed, u, visible: true }; };

  // ------------------------------------------------------------------------------------------------ THE BIG CHAIR
  C.big = bigRig();
  function bigRig() {
    let ob = SET.bigChair19;
    if (!ob && E.G.t19_bigchair) { ob = E.G.t19_bigchair.scene.clone(true); world.add(ob); }
    if (!ob) return null;
    const B = { ob };
    const base = { p: ob.position.clone(), yaw: ob.rotation.y, s: ob.scale.x };
    B.baseYaw = base.yaw;
    const nm = n => ob.getObjectByName(n);
    const N = { Frame: nm('Frame'), Lid: nm('Lid'), EyeL: nm('EyeL'), EyeR: nm('EyeR'), Trumpet: nm('Trumpet'), SeamShoe: nm('SeamShoe'), SeamBoot: nm('SeamBoot'), Mailbag: nm('Mailbag'), Hoard: nm('Hoard') };
    home(ob); for (const n of Object.values(N)) if (n) home(n);
    const REST = new Map(); for (const n of Object.values(N)) if (n) REST.set(n, { p: n.position.clone(), q: n.quaternion.clone(), s: n.scale.clone() });
    const rest = n => { const r = REST.get(n); if (!r) return; n.position.copy(r.p); n.quaternion.copy(r.q); n.scale.copy(r.s); n.visible = true; };
    for (const n of Object.values(N)) if (n) n.traverse(m => { if (m.isMesh) m.frustumCulled = false; });
    B.baseMatrix = () => new THREE.Matrix4().compose(base.p, new THREE.Quaternion().setFromAxisAngle(Y, base.yaw), v3(base.s, base.s, base.s));
    // the glints (an additive 4-point star on each eye)
    const star = (() => { const c = document.createElement('canvas'); c.width = c.height = 128; const g = c.getContext('2d'), gr = g.createRadialGradient(64, 64, 0, 64, 64, 64);
      gr.addColorStop(0, 'rgba(255,255,255,1)'); gr.addColorStop(0.15, 'rgba(255,240,220,0.8)'); gr.addColorStop(1, 'rgba(255,220,200,0)'); g.fillStyle = gr; g.fillRect(0, 0, 128, 128);
      g.fillStyle = 'rgba(255,255,255,0.95)'; for (const r of [0, PI / 2]) { g.save(); g.translate(64, 64); g.rotate(r); g.beginPath(); g.moveTo(-62, 0); g.lineTo(0, -5); g.lineTo(62, 0); g.lineTo(0, 5); g.fill(); g.restore(); }
      const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t; })();
    const GL = [];
    for (const e of [N.EyeL, N.EyeR]) { if (!e) continue; const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: star, blending: THREE.AdditiveBlending, depthWrite: false, transparent: true, color: 0xfff4e8 }));
      s.position.set(-0.22, 0.24, 0.34); s.scale.setScalar(0.001); s.renderOrder = 6; e.add(s); home(s, false); s.visible = false; GL.push(s); }
    // the lump under the cushion: vertex displacement of the Lid's top, driven by a home()'d control object (reset every frame)
    const LC = new THREE.Object3D(); LC.name = 'BigLumpCtl'; world.add(LC); home(LC); LC.position.set(0, 0, 0);
    const lidMeshes = []; if (N.Lid) N.Lid.traverse(m => { if (m.isMesh) { m.geometry = m.geometry.clone(); const P = m.geometry.attributes.position; lidMeshes.push({ m, P0: Float32Array.from(P.array) }); } });
    const lbb = N.Lid ? new THREE.Box3().setFromObject(N.Lid) : null;
    let lumpKey = '';
    const lidLocal = new THREE.Box3(); for (const L of lidMeshes) { L.m.geometry.computeBoundingBox(); lidLocal.union(L.m.geometry.boundingBox); }
    const applyLump = () => { const key = LC.position.toArray().map(x => x.toFixed(4)).join(','); if (key === lumpKey) return; lumpKey = key;
      const [lx, h, lz] = LC.position.toArray(), cx = (lidLocal.min.x + lidLocal.max.x) / 2, cz = (lidLocal.min.z + lidLocal.max.z) / 2, hx = (lidLocal.max.x - lidLocal.min.x) / 2, hz = (lidLocal.max.z - lidLocal.min.z) / 2;
      const x0 = cx + lx * hx * 0.8, z0 = cz + lz * hz * 0.8, top = lidLocal.max.y - 0.45, r = 0.55;
      for (const L of lidMeshes) { const P = L.m.geometry.attributes.position, a = P.array, b = L.P0;
        for (let i = 0; i < P.count; i++) { a[3 * i] = b[3 * i]; a[3 * i + 2] = b[3 * i + 2]; const y = b[3 * i + 1];
          a[3 * i + 1] = h && y > top ? y + h * Math.exp(-(Math.pow((b[3 * i] - x0) / r, 4) + Math.pow((b[3 * i + 2] - z0) / r, 4))) * clamp((y - top) / 0.3) : y; }
        P.needsUpdate = true; L.m.geometry.computeVertexNormals(); } };
    for (const L of lidMeshes) L.m.onBeforeRender = applyLump;
    // shape: the key points (model space) for the lean / the tip
    const P = pts(ob, /^(Hoard)$/);
    const bb = new THREE.Box3(); for (const k of P) bb.expandByPoint(v3(...k));
    const zFront = 2.25, zBack = -2.25;      // the bun-foot centres (model z)
    // THE TIP TABLE: over the LEFT arm (+Z axis turn, the front stays facing the trap), turned about its own centre line (the four
    // teams heave it over by the legs: it does not roll 12 m across the square), its lowest point kept ON the cobbles every step,
    // then a settle about X to the stable rest (the back top roll + the arm fronts on the cobbles)
    const TIP = (() => {
      const steps = 220, out = [], q = new THREE.Quaternion(), pos = v3(0, 0, 0), dq = new THREE.Quaternion(), c = v3(0, 0, 0), w = v3(0, 0, 0);
      const lowPt = () => { let lo = 1e9; for (const k of P) { w.set(k[0], k[1], k[2]).applyQuaternion(q).add(pos); if (w.y < lo - 1e-9) { lo = w.y; c.copy(w); } else if (Math.abs(w.y - lo) < 0.02) c.lerp(w, 0.02); } return lo; };
      const com = v3(0, bb.min.y + (bb.max.y - bb.min.y) * 0.4, 0), cw = v3(0, 0, 0);
      const comY = () => cw.copy(com).applyQuaternion(q).add(pos).y;
      out.push({ q: q.clone(), p: pos.clone() });
      const roll = (axis, da) => { dq.setFromAxisAngle(axis, da); q.premultiply(dq); pos.set(0, 0, 0); const lo = lowPt(); pos.y = -lo; };   // turned about its own centre line (the teams carry it over), lowest point ON the cobbles
      const dA = PI / steps; for (let i = 0; i < steps; i++) { roll(Z, dA); out.push({ q: q.clone(), p: pos.clone() }); }
      // settle about X (whichever way lowers the COM)
      for (const s of [1, -1]) { let n = 0; while (n < 200) { const q0 = q.clone(), p0 = pos.clone(), h0 = comY(); roll(X, s * 0.01); if (comY() > h0 - 1e-5) { q.copy(q0); pos.copy(p0); break; } n++; out.push({ q: q.clone(), p: pos.clone() }); } if (n) break; }
      return out; })();
    B.TIP_N = TIP.length;
    const tipAt = u => { const x = clamp(u) * (TIP.length - 1), i = Math.min(TIP.length - 2, Math.floor(x)), f = x - i, a = TIP[i], b = TIP[i + 1];
      return { q: a.q.clone().slerp(b.q, f), p: a.p.clone().lerp(b.p, f) }; };
    B.matrix = (o = {}) => {
      const M = B.baseMatrix();
      if (o.lean) { const a = 0.62 * eio(o.lean); _a.makeTranslation(0, 0, 1.4 * eio(o.lean)); M.multiply(_a); pivotRot(M, X, a, _v.set(0, 0, zFront + 0.12)); }
      if (o.tip) { const T = tipAt(o.tip); _a.makeTranslation(T.p.x, T.p.y, T.p.z); M.multiply(_a); _a.makeRotationFromQuaternion(T.q); M.multiply(_a); }
      if (o.shake) { const t = o.t || 0, k = o.shake; _a.makeRotationFromEuler(new THREE.Euler(0.012 * k * Math.sin(2 * PI * 7.1 * t), 0.008 * k * Math.sin(2 * PI * 5.3 * t + 1), 0.014 * k * Math.sin(2 * PI * 8.7 * t + 2))); M.multiply(_a); }
      return M; };
    B.pose = (o = {}) => {
      const M = B.matrix(o); M.decompose(ob.position, ob.quaternion, ob.scale); ob.visible = o.visible ?? true;
      for (const n of Object.values(N)) if (n) rest(n);
      if (N.Lid) { N.Lid.rotateX(-LIDMAX * clamp(o.lid || 0, -0.1, 1.25));
        const br = o.breathe ? o.breathe * Math.sin(2 * PI * (o.t || 0) / 3.4) : 0; if (br) N.Lid.scale.set(1 + 0.012 * br, 1 + 0.06 * br, 1 + 0.012 * br); }
      if (o.lump) LC.position.set(o.lump.x || 0, o.lump.h || 0, o.lump.z || 0);
      const e = clamp(o.eyes || 0, 0, 1.3);
      for (const n of [N.EyeL, N.EyeR]) if (n) { n.translateZ(0.28 * e); n.scale.multiplyScalar(1 + 0.05 * e); }
      for (const s of GL) { const g = o.glint || 0; s.visible = g > 0.01; s.scale.setScalar(0.9 * g); s.material.opacity = Math.min(1, g * 1.4); }
      if (N.Trumpet && o.toot) { const t = o.t || 0, k = o.toot; N.Trumpet.rotateZ(0.12 * k * Math.sin(2 * PI * 9 * t)); N.Trumpet.rotateY(0.08 * k * Math.sin(2 * PI * 6 * t + 1)); }
      for (const h of o.hide || []) if (N[h]) N[h].visible = false;
      ob.updateMatrixWorld(true);
      const mouth = v3(0, 2.3, 0.4).applyMatrix4(M), feet = {};
      for (const [k, x, z] of [['FL', -2.65, zFront], ['FR', 2.65, zFront], ['BL', -2.65, zBack], ['BR', 2.65, zBack]]) feet[k] = v3(x, 0.45, z).applyMatrix4(M);
      return { mouth, feet }; };
    // a seam thing flying out (32): a world clone of that node (home'd: hidden unless posed); pose({ p (world), ang, axis })
    B.prop = name => { const src = N[name]; if (!src) return null; const o = src.clone(true); o.traverse(m => { m.visible = true; }); o.position.set(0, 0, 0); o.quaternion.identity(); const g = new THREE.Group(); g.add(o);
      o.traverse(m => { if (m.isMesh) { m.castShadow = true; m.geometry = m.geometry.clone(); } });
      const bbx = new THREE.Box3().setFromObject(o), c = bbx.getCenter(v3(0, 0, 0)); o.traverse(m => { if (m.isMesh) m.geometry.translate(-c.x, -c.y, -c.z); });
      world.add(g); g.visible = false; home(g, false);
      return { ob: g, pose(q = {}) { g.visible = q.visible ?? true; if (!g.visible) return; g.position.copy(q.p); g.quaternion.setFromAxisAngle(q.axis || X, q.ang || 0); } }; };
    B.snore = t => ({ breathe: 1 });
    B.eyes = (t, t0) => { const d = t - t0; const e = d <= 0 ? 0 : d < 0.12 ? eout(d / 0.12) * 1.25 : 1 + 0.25 * Math.exp(-(d - 0.12) / 0.08) * Math.cos(2 * PI * (d - 0.12) / 0.2);
      const g = d > 0.1 && d < 0.75 ? Math.sin(PI * (d - 0.1) / 0.65) : 0; return { eyes: e, glint: g }; };
    B.leanT = (t, t0, dur = 1.6) => ({ lean: eio((t - t0) / dur), lid: 1.15 * eio((t - t0 - 0.2) / dur) });
    B.tipT = (t, t0, tTh) => { // u: creak (slow, 40 %) then a gravity fall into THOOM at tTh, then the table's settle part
      const n0 = 220 / (TIP.length - 1);    // the share of the table that is the 180-degree roll
      if (t <= t0) return { tip: 0, shake: 0 };
      if (t < tTh) { const u = (t - t0) / (tTh - t0); return { tip: n0 * (0.25 * u + 0.75 * Math.pow(u, 3)), shake: 0.4 * (1 - u) }; }
      const d = t - tTh; return { tip: lerp(n0, 1, sm(0, 0.35, d)), shake: Math.exp(-d / 0.35) * 1.6 }; };
    B.cough = (t, t0, o = {}) => { const n = o.n ?? 3, per = o.period ?? 0.45, d = t - t0; if (d < 0 || d > n * per) return { lid: 0, shake: 0 };
      const f = (d % per) / per; return { lid: 0.42 * Math.pow(Math.sin(PI * clamp(f / 0.6)), 2), shake: 0.6 * Math.exp(-f * 3) }; };
    B.burp = (t, t0) => { const d = t - t0, k = d > 0 && d < 0.45 ? Math.sin(PI * d / 0.45) : 0, lk = d > -0.6 && d < 0.6 ? 1 - Math.abs(d) / 0.6 : 0;
      return { lid: 0.16 * k, lump: { x: 0.2, z: lerp(0.7, -0.6, clamp((d + 0.6) / 1.2)), h: 0.22 * lk } }; };
    return B; }
  return C;
}
